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

# Workshop mobile API

## Account types

Accounts are registered as `Customer`, `Workshop`, or `Shop`. The API stores these enum values as strings, and email addresses are unique within each type, so the same email can be used for separate customer and workshop accounts. Registration and login requests that omit `userType` continue to use `Customer`.

Apply the `AddUserTypes` migration to add the account type column and composite unique index. Existing accounts are migrated as `Customer`.

## Workshop mobile API

The MyCarApp Taller mobile app uses the authenticated workshop routes below. A workshop profile is linked to the signed-in user; vehicles are looked up by license plate from the existing vehicle database and added to that workshop with status `Entered`.

- `GET /api/v1/workshops/me` — get the signed-in user's workshop profile (`204 No Content` when it has not been created yet).
- `PUT /api/v1/workshops/me` — create or update the workshop profile; the registration email is taken from the signed-in account. `features` accepts `Towing`, `CreditCards`, `InvoiceTypeA`, and `MercadoPago`.
- `GET /api/v1/workshops/me/vehicles` — list vehicles currently entered at the workshop.
- `POST /api/v1/workshops/me/vehicles/intake` — add a registered vehicle by `{ "licensePlate": "..." }`.
- `GET /api/v1/workshops/me/vehicles/{vehicleId}/repairs` — list repairs recorded by this workshop for the vehicle.
- `POST /api/v1/workshops/me/vehicles/{vehicleId}/repairs` — add a repair as multipart form data; `invoiceImage` is an optional JPEG, PNG, or WebP image (maximum 5 MB).

Apply the `AddWorkshopVehicleIntake` and `AddUserTypes` EF Core migrations before using these routes.

## Parts shop mobile API

The MyCarApp Shop mobile app uses authenticated `Shop` accounts and these routes:

- `GET /api/v1/parts-shops/me/profile` and `PUT /api/v1/parts-shops/me/profile` — read or save shop contact details, supported vehicle brands, and part categories.
- `GET /api/v1/parts-shops/me/part-requests` — list active requests matching the shop's configured brands and categories.
- `GET /api/v1/parts-shops/me/part-requests/{requestId}` — read requested part and vehicle details. Requesting workshop identity is not included.
- `DELETE /api/v1/parts-shops/me/part-requests/{requestId}` — hide a request for the current shop only; it does not delete the workshop's publication.
- `POST /api/v1/parts-shops/me/part-requests/{requestId}/offers` — submit one or more offers with quality, price, and optional part brand.
- `GET /api/v1/parts-shops/me/offers` — list this shop's submitted offers.
- `PUT /api/v1/parts-shops/me/offers/{offerId}` — update an offer's price and optional brand without changing its quality or request.
- `DELETE /api/v1/parts-shops/me/offers/{offerId}` — remove one of this shop's offers.

Apply the `AddPartRequestsAndOffers`, `AddPartRequestCategory`, and `AddPartsShopSupport` EF Core migrations before using these routes.

## Customer profile API

- `GET /api/v1/users/me` returns the authenticated user's ID, name, registration email, account type, optional phone number, preferred language, and dark-mode preference.
- `PUT /api/v1/users/me` updates the authenticated user's required `name`, optional `phoneNumber`, `preferredLanguage` (`en` or `es`), and `darkMode`; the email and ID are never accepted from the request.

Apply the `AddUserProfilePhoneNumber` and `AddUserProfilePreferences` EF Core migrations before using profile updates.
