using eApps.MSA.Infrastructure.CosmosDB.Configurations;
using eApps.MSA.Infrastructure.CosmosDB.Extensions;
using eApps.MSA.Infrastructure.CosmosDB.Interfaces;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.IdentityModel.Tokens;
using System;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;

namespace MyCarApp.Tests.Api;


public class CustomWebApplicationFactory<TStartup>
    : WebApplicationFactory<TStartup> where TStartup : class
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureAppConfiguration(configurationBuilder =>
        {
            var integrationConfig = GetConfiguration();

            configurationBuilder.AddConfiguration(integrationConfig);
        });

        builder.ConfigureServices(services =>
        {
            var cosmosDB = services.SingleOrDefault(
                d => d.ServiceType ==
                    typeof(ICosmosDbContainerFactory));

            services.Remove(cosmosDB);

            var configuration = GetConfiguration();

            var cosmosDbConfig = configuration.GetSection("ConnectionStrings:CosmosDB").Get<CosmosDbSettings>();
            services.AddCosmosDb(cosmosDbConfig.EndpointUrl,
                            cosmosDbConfig.PrimaryKey,
                            cosmosDbConfig.DatabaseId,
                            cosmosDbConfig.Containers);
        });
    }

    private IConfigurationRoot GetConfiguration()
    {
        var integrationConfig = new ConfigurationBuilder()
               .AddJsonFile("appsettings.E2ETest.json")
               .AddEnvironmentVariables()
               .Build();

        return integrationConfig;
    }

    protected override void ConfigureClient(HttpClient client)
    {
        var accessToken = GenerateToken();
        base.ConfigureClient(client);

        var bearerToken = "Bearer " + accessToken;
        client.DefaultRequestHeaders.Add("Authorization", bearerToken);

    }

    private string GenerateToken()
    {
        var configuration = GetConfiguration();

        var mySecurityKey = new SymmetricSecurityKey(Encoding.ASCII.GetBytes(configuration["Authentication:JwtBearer:SecurityKey"]));

        var myIssuer = configuration["Authentication:JwtBearer:Issuer"];
        var myAudience = configuration["Authentication:JwtBearer:Audience"];

        var tokenHandler = new JwtSecurityTokenHandler();
        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Expires = DateTime.UtcNow.AddDays(1),
            Issuer = myIssuer,
            Audience = myAudience,
            SigningCredentials = new SigningCredentials(mySecurityKey, SecurityAlgorithms.HmacSha256)
        };

        var token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }

    public async Task ExecuteScopeAsync(Func<IServiceProvider, Task> action)
    {
        using (var scope = Services.GetService<IServiceScopeFactory>().CreateScope())
        {
            await action(scope.ServiceProvider);
        }
    }

     
    public async Task ExecuteDbAsync(Func<ICosmosDbContainerFactory, Task> action)
    {
        await ExecuteScopeAsync(sp => action(sp.GetService<ICosmosDbContainerFactory>()));
    }

public async Task RespawnDbContext()
    {
        await ExecuteDbAsync(async context =>
        {
            await context.DeleteContainersAsync();
            await context.EnsureDbSetupAsync();
        });
    }
}