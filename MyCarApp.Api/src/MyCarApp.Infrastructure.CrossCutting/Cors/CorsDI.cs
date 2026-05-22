using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace MyCarApp.Infrastructure.CrossCutting.Cors;

public static class CorsDI
{
    public const string CORS_POLICY_NAME = "CorsPolicy";

    public static IServiceCollection AddCors(this IServiceCollection services, IConfiguration configuration)
    {
        IConfigurationSection optionsConfig = configuration.GetSection("CorsOptions");

        CorsOptions corsOptions = new();
        optionsConfig.Bind(corsOptions);

        services.AddCors(cfg =>
        {
            cfg.AddPolicy(CORS_POLICY_NAME,
                builder =>
                {
                    if (corsOptions.Origins != null)
                        builder.WithOrigins(corsOptions.Origins).SetIsOriginAllowedToAllowWildcardSubdomains();
                    else
                        builder.AllowAnyOrigin();

                    if (corsOptions.Methods != null)
                        builder.WithMethods(corsOptions.Methods).AllowAnyMethod();
                    else
                        builder.AllowAnyMethod();

                    if (corsOptions.Headers != null)
                        builder.WithHeaders(corsOptions.Headers).AllowAnyHeader();
                    else
                        builder.AllowAnyHeader();

                    if (corsOptions == null || corsOptions.AllowCredentials)
                        builder.AllowCredentials();
                });
        });

        return services;
    }
}
