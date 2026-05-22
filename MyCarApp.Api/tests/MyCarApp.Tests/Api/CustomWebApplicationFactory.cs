using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;
using MyCarApp.Infrastructure.Data.Persistence;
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
            IConfigurationRoot integrationConfig = GetConfiguration();
            configurationBuilder.AddConfiguration(integrationConfig);
        });

        builder.ConfigureServices(services =>
        {
            ServiceDescriptor? existingDb = services.SingleOrDefault(
                d => d.ServiceType == typeof(DbContextOptions<MyCarAppDbContext>));

            if (existingDb != null)
                services.Remove(existingDb);

            services.AddDbContext<MyCarAppDbContext>(options =>
                options.UseSqlite("DataSource=:memory:"));
        });
    }

    private IConfigurationRoot GetConfiguration()
    {
        return new ConfigurationBuilder()
            .AddJsonFile("appsettings.E2ETest.json")
            .AddEnvironmentVariables()
            .Build();
    }

    protected override void ConfigureClient(HttpClient client)
    {
        string accessToken = GenerateToken();
        base.ConfigureClient(client);
        client.DefaultRequestHeaders.Add("Authorization", "Bearer " + accessToken);
    }

    private string GenerateToken()
    {
        IConfigurationRoot configuration = GetConfiguration();

        SymmetricSecurityKey securityKey = new(Encoding.ASCII.GetBytes(configuration["Authentication:JwtBearer:SecurityKey"]));

        JwtSecurityTokenHandler tokenHandler = new();
        SecurityTokenDescriptor tokenDescriptor = new()
        {
            Expires = DateTime.UtcNow.AddDays(1),
            Issuer = configuration["Authentication:JwtBearer:Issuer"],
            Audience = configuration["Authentication:JwtBearer:Audience"],
            SigningCredentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256)
        };

        SecurityToken token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }

    public async Task ExecuteScopeAsync(Func<IServiceProvider, Task> action)
    {
        using IServiceScope scope = Services.GetService<IServiceScopeFactory>().CreateScope();
        await action(scope.ServiceProvider);
    }

    public async Task ExecuteDbAsync(Func<MyCarAppDbContext, Task> action)
    {
        await ExecuteScopeAsync(sp => action(sp.GetRequiredService<MyCarAppDbContext>()));
    }

    public async Task RespawnDbContext()
    {
        await ExecuteDbAsync(async dbContext =>
        {
            await dbContext.Database.EnsureDeletedAsync();
            await dbContext.Database.EnsureCreatedAsync();
        });
    }
}