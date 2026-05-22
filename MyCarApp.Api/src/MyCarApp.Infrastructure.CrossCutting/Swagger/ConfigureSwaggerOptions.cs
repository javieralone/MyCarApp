using Microsoft.AspNetCore.Mvc.ApiExplorer;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Microsoft.OpenApi.Models;
using Swashbuckle.AspNetCore.SwaggerGen;

namespace MyCarApp.Infrastructure.CrossCutting.Swagger;

public class ConfigureSwaggerOptions : IConfigureOptions<SwaggerGenOptions>
{
    readonly IApiVersionDescriptionProvider provider;
    readonly SwaggerOptions swaggerOptions;

    public ConfigureSwaggerOptions(IApiVersionDescriptionProvider provider, IOptions<SwaggerOptions> swaggerOptions)
    {
        this.provider = provider;
        this.swaggerOptions = swaggerOptions.Value;
    }

    public void Configure(SwaggerGenOptions options)
    {
        foreach (ApiVersionDescription description in provider.ApiVersionDescriptions)
        {
            options.SwaggerDoc(description.GroupName, CreateInfoForApiVersion(description));
        }

        options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
        {
            In = ParameterLocation.Header,
            Description = "Please enter a valid token",
            Name = "Authorization",
            Type = SecuritySchemeType.Http,
            BearerFormat = "JWT",
            Scheme = "Bearer"
        });

        options.AddSecurityRequirement(new OpenApiSecurityRequirement
        {
            {
                new OpenApiSecurityScheme
                {
                    Reference = new OpenApiReference
                    {
                        Type = ReferenceType.SecurityScheme,
                        Id = "Bearer"
                    }
                },
                new string[] { }
            }
        });
    }

    OpenApiInfo CreateInfoForApiVersion(ApiVersionDescription description)
    {
        OpenApiInfo info = new()
        {
            Title = swaggerOptions.Title,
            Version = description.ApiVersion.ToString(),
            Description = swaggerOptions.Description,
            Contact = new OpenApiContact() { Name = swaggerOptions.ContactName, Email = swaggerOptions.ContacEmail },
            License = new OpenApiLicense() { Name = swaggerOptions.License, Url = new Uri(swaggerOptions.LicenseUrl) }
        };

        if (description.IsDeprecated)
        {
            info.Description += swaggerOptions.DeprecatedVersion;
        }

        return info;
    }
}
