using eApps.MSA.Infrastructure.CosmosDB.Configurations;
using eApps.MSA.Infrastructure.CosmosDB.Extensions;
using Microsoft.Extensions.DependencyInjection;

namespace MyCarApp.Infrastructure.Data;

public static class ConfigureServices
{    
    public static void AddRepositories(this IServiceCollection services, CosmosDbSettings cosmosDbConfig)
    {
        // register CosmosDB client and data repositories
        services.AddCosmosDb(cosmosDbConfig.EndpointUrl,
                             cosmosDbConfig.PrimaryKey,
                             cosmosDbConfig.DatabaseId,
                             cosmosDbConfig.Containers);
    }
}
