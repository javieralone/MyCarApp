# MyCarApp.Api
API Template Service using Cosmos DB

# Index
- [Requirements](#requirements)
- [Description](#description)
- [Cosmos DB Configuration](#cosmos-db-configuration)
- [Packages](#packages)
# Requirements

.Net 6.0

# Description
The difference between this template and the SQL DB Template is related with entities. The entities should be the most simple way, we don't need to use Value Object, Custom Enumeration, and other things. Because the information is parse to Json, so, for each customization we will need to add Customization Json adding more complexity to the code.

# Cosmos DB Configuration
We need to add the configuration related with Cosmos DB:
- <b>Endpoint:</b> it is the url of the Cosmo DB Resource.
- <b>Key:</b> it is the key of Cosmos DB
- <b>DatabaseId:</b> It is the name of the DB where we will group the containers, the more common is one DB by Services.
- <b>Containers</b>: you will have the numbers of containers related with the number of collection that you will need to save. In this example, we have two collection S<i>tudent</i> and <i>Course</i>.
Each collection will have a Name of the Collection (example: Student) and the Partition Key to group the information (example: email)

You could access to that information in [Cosmos Keys](https://portal.azure.com/#@Formeld.onmicrosoft.com/resource/subscriptions/d9c86c72-7d9e-4f68-bfea-e284d52a296a/resourceGroups/FDRGEIAZDEV0001/providers/Microsoft.DocumentDB/databaseAccounts/fdcdeidev0001/keys)


<pre><code>
"ConnectionStrings": {
    "CosmosDB": {
      "EndpointUrl": "URL",
      // default primary key used by CosmosDB emulator
      "PrimaryKey": "KEY",
      "DatabaseId": "TemplateIntegrationTest",
      "Containers": [
        {
          "Name": "Student",
          "PartitionKey": "/Email"
        },
        {
          "Name": "Course",
          "PartitionKey": "/Name"
        }
      ]
    }
  }
</code></pre>

<b>NOTE:</b> When the service is up the DB and Containers are created using the info of the setting.

# References

- [AspNetCore.Diagnostics.HealthChecks](https://github.com/Xabaril/AspNetCore.Diagnostics.HealthChecks)
- [Bogus for .NET: C#, F#, and VB.NET](https://github.com/bchavez/Bogus)
- [C# Functional Programming Language Extensions](https://github.com/louthy/language-ext)
- [Fluent Assertions](https://fluentassertions.com/)
- [Fluent Validation](https://docs.fluentvalidation.net/en/latest/)
- [MediatR](https://github.com/jbogard/MediatR)
- [Problem Details](https://github.com/khellang/Middleware)
- [Scrutor](https://github.com/khellang/Scrutor)
- [Specication Pattern to Cosmos DB](https://github.com/ardalis/Specification)
