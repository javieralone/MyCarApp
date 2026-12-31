using MediatR;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.IdentityModel.Tokens;
using MyCarApp.Infrastructure.CrossCutting.Authentications;
using MyCarApp.Infrastructure.Data.Persistence;
using MyCarApp.Queries.Workshops.Profile;
using System.Collections.Generic;
using System;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Net.Http;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Security.Claims;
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
            configurationBuilder.AddInMemoryCollection(GetTestSettings());
        });

        builder.ConfigureServices(services =>
        {
            services.RemoveAll<IMediator>();
            services.AddSingleton(_ => DispatchProxy.Create<IMediator, DefaultMediatorProxy>());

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
            .AddInMemoryCollection(GetTestSettings())
            .AddEnvironmentVariables()
            .Build();
    }

    private static Dictionary<string, string?> GetTestSettings() => new()
    {
        ["Authentication:JwtBearer:SecurityKey"] = "MyCarAppTestKey_MustBeAtLeast32Chars",
        ["Authentication:JwtBearer:Issuer"] = "MyCarApp.Tests",
        ["Authentication:JwtBearer:Audience"] = "MyCarApp.Tests",
        ["ConnectionStrings:DefaultConnection"] = "Data Source=:memory:"
    };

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
            Subject = new ClaimsIdentity(new[]
            {
                new Claim(Claims.UserIdentifier, "d12f3501-2625-42ef-96ac-0aa1da4ff5f0")
            }),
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

public class DefaultMediatorProxy : DispatchProxy
{
    protected override object? Invoke(MethodInfo? targetMethod, object?[]? args)
    {
        if (args?.FirstOrDefault() is GetMyWorkshopProfileQuery)
            return Task.FromResult<WorkshopProfileResponse?>(null);

        Type? returnType = targetMethod?.ReturnType;
        if (returnType == typeof(Task))
            return Task.CompletedTask;

        if (returnType?.IsGenericType == true && returnType.GetGenericTypeDefinition() == typeof(Task<>))
            return CreateTaskMethod.MakeGenericMethod(returnType.GenericTypeArguments[0]).Invoke(null, null);

        throw new NotSupportedException($"Unsupported mediator method return type: {returnType}");
    }

    private static readonly MethodInfo CreateTaskMethod =
        typeof(DefaultMediatorProxy).GetMethod(nameof(CreateTask), BindingFlags.NonPublic | BindingFlags.Static)!;

    private static Task<T> CreateTask<T>() => Task.FromResult(CreateDefault<T>());

    private static T CreateDefault<T>()
    {
        Type type = typeof(T);
        if (type.IsGenericType && type.GetGenericTypeDefinition() == typeof(IEnumerable<>))
            return (T)(object)Array.CreateInstance(type.GenericTypeArguments[0], 0);

        return type.IsValueType
            ? default!
            : (T)RuntimeHelpers.GetUninitializedObject(type);
    }
}