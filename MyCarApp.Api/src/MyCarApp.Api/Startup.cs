using eApps.MSA.Infrastructure.CosmosDB.Extensions;
using eApps.MSA.Infrastructure.CrossCutting.Cors;
using HealthChecks.UI.Client;
using Hellang.Middleware.ProblemDetails;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.AspNetCore.Mvc.ApiExplorer;
using Serilog;
using MyCarApp.Api.ConfigureServices;

namespace MyCarApp.Api;

public class Startup
{
    public Startup(IConfiguration configuration, IWebHostEnvironment environment)
    {
        Configuration = configuration;
        Environment = environment;
    }

    public IConfiguration Configuration { get; }
    public IWebHostEnvironment Environment { get; }

    public void ConfigureServices(IServiceCollection services)
    {
        // Add services to the container.

        services.AddControllers();
        // Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
        services.AddEndpointsApiExplorer();
        services.AddConfigureServices(Configuration);
        services.AddProblemDetails(pbo => ProblemDetailsConfiguration.ConfigureProblemDetails(pbo, Environment));
    }


    public void Configure(IApplicationBuilder app, IApiVersionDescriptionProvider apiVersionDescriptionProvider)
    {
        // Configure the HTTP request pipeline.
        if (Environment.IsDevelopment())
        {
            app.UseSwagger();
            app.UseSwaggerUI(
                options =>
                {
                    // build a swagger endpoint for each discovered API version
                    foreach (var description in apiVersionDescriptionProvider.ApiVersionDescriptions)
                    {
                        options.SwaggerEndpoint($"/swagger/{description.GroupName}/swagger.json", description.GroupName.ToUpperInvariant());
                    }
                });

        }
        app.UseCors(CorsDI.CORS_POLICY_NAME);

        app.EnsureCosmosDbIsCreated();

        app.UseSerilogRequestLogging(opts => opts.GetLevel = StartupExtensions.CustomGetLevel);
        app.UseHealthChecks("/health", new HealthCheckOptions
        {
            Predicate = _ => true,
            ResponseWriter = UIResponseWriter.WriteHealthCheckUIResponse
        });

        app.UseProblemDetails();

        app.UseHttpsRedirection();

        app.UseAuthentication();
        app.UseAuthorization();
    }
}
