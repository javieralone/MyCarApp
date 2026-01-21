using eApps.MSA.Infrastructure.CosmosDB.Configurations;
using eApps.MSA.Infrastructure.CrossCutting.Authentications;
using eApps.MSA.Infrastructure.CrossCutting.Cors;
using eApps.MSA.Infrastructure.CrossCutting.HealthCheck;
using eApps.MSA.Infrastructure.CrossCutting.Swagger;
using FluentValidation;
using MediatR;
using MyCarApp.Api.Behaviors;
using MyCarApp.Commands;
using MyCarApp.Commands.Tokens.Models;
using MyCarApp.Infrastructure.Data;
using MyCarApp.Queries;
using Newtonsoft.Json.Converters;
using Serilog.Events;

namespace MyCarApp.Api.ConfigureServices;

internal static class StartupExtensions
{
    internal static void AddConfigureServices(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddCors(configuration);
        services.Configure<SwaggerOptions>(settings => configuration.GetSection("SwaggerOptions").Bind(settings));
        services.AddApiVersioning();        
        services.AddSwagger();
        services.AddBearerAuthentication(configuration);
        services.AddSwaggerGenNewtonsoftSupport();
        services.AddApiHealthChecks();
        services.AddMediatrHandlers();
        services.AddPipelineBehaviors();
        // Cosmos DB for application data
        var cosmosDbConfig = configuration.GetSection("ConnectionStrings:CosmosDB").Get<CosmosDbSettings>();
        services.AddRepositories(cosmosDbConfig);
        services.Configure<LoginConfiguration>(configuration.GetSection("Login"));
        services.Configure<BearerAuthenticationConfiguration>(configuration.GetSection("Authentication:JwtBearer"));
        services.AddControllers().AddNewtonsoftJson(options =>
            options.SerializerSettings.Converters.Add(new StringEnumConverter()));
    }

    internal static void AddMediatrHandlers(this IServiceCollection services)
    {
        services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(typeof(MediatrQueriesEntry).Assembly));
        services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(typeof(MediatrCommandsEntry).Assembly));
    }

    internal static void AddPipelineBehaviors(this IServiceCollection services)
    {
        services.AddTransient(typeof(IPipelineBehavior<,>), typeof(LoggingPipelineBehavior<,>));
        services.AddTransient(typeof(IPipelineBehavior<,>), typeof(ValidatorPipelineBehavior<,>));
        services.Scan(scan => scan
            .FromAssembliesOf(typeof(MediatrCommandsEntry))
            .AddClasses(@class => @class.AssignableTo(typeof(IValidator<>)))
            .AsImplementedInterfaces());
    }

    public static void AddApiVersioning(this IServiceCollection services)
    {
        services.AddApiVersioning(options =>
        {
            // reporting api versions will return the headers "api-supported-versions" and "api-deprecated-versions"
            options.ReportApiVersions = true;
        });

        services.AddVersionedApiExplorer(
            options =>
            {
                // add the versioned api explorer, which also adds IApiVersionDescriptionProvider service
                // note: the specified format code will format the version as "'v'major[.minor][-status]"
                options.GroupNameFormat = "'v'VVV";

                // note: this option is only necessary when versioning by url segment. the SubstitutionFormat
                // can also be used to control the format of the API version in route templates
                options.SubstituteApiVersionInUrl = true;
            });
    }

    internal static LogEventLevel CustomGetLevel(HttpContext ctx, double _, Exception ex) =>
           ex != null
                ? LogEventLevel.Error
                : ctx.Response.StatusCode > 499
                    ? LogEventLevel.Error
                    : IsHealthCheckEndpoint(ctx) // Not an error, check if it was a health check
                        ? LogEventLevel.Debug   // Was a health check, use Verbose
                        : LogEventLevel.Information;

    private static bool IsHealthCheckEndpoint(HttpContext ctx)
    {
        var path = ctx?.Request?.Path.Value;
        if (path != null)
        {
            if (path.ToLower().Contains("watchdog"))
                return true;
            if (path.ToLower().Contains("/health"))
                return true;
        }
        // No endpoint, so not a health check endpoint
        return false;
    }
}
