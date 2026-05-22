using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;
using System.Text;

namespace MyCarApp.Infrastructure.CrossCutting.Authentications;

public static class AuthenticationExtension
{
    public static void AddBearerAuthentication(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<AuthenticationConfiguration>(configuration.GetSection("Authentication:JwtBearer"));

        services.AddAuthentication(options =>
        {
            options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
            options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
        }).AddJwtBearer(options =>
        {
            options.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.ASCII.GetBytes(configuration["Authentication:JwtBearer:SecurityKey"])),
                ValidateIssuer = true,
                ValidIssuer = configuration["Authentication:JwtBearer:Issuer"],
                ValidateAudience = true,
                ValidAudience = configuration["Authentication:JwtBearer:Audience"],
                ValidateLifetime = true,
                ClockSkew = TimeSpan.Zero
            };

            options.Events = new JwtBearerEvents
            {
                OnChallenge = context =>
                {
                    if (context.AuthenticateFailure == null)
                    {
                        throw new AuthenticationException("Authentication token is not present");
                    }

                    throw new AuthenticationException("Authentication token validation failed: " + context.AuthenticateFailure.Message);
                }
            };
        });
    }
}
