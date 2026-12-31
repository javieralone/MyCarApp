using MyCarApp.Api;
using MyCarApp.Tests.Api;
using System;
using System.Collections.Generic;
using System.Net;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Text;
using System.Threading.Tasks;
using Xunit;

namespace MyCarApp.Tests.E2E;

[Collection("IntegrationTests")]
public class ApiEndpointsShould : IClassFixture<CustomWebApplicationFactory<Startup>>
{
    private static readonly string Id = "d12f3501-2625-42ef-96ac-0aa1da4ff5f0";
    private readonly CustomWebApplicationFactory<Startup> _factory;

    public ApiEndpointsShould(CustomWebApplicationFactory<Startup> factory)
    {
        _factory = factory;
    }

    public static IEnumerable<object[]> AuthenticatedEndpoints()
    {
        yield return Endpoint(HttpMethod.Post, "/api/v1/login", HttpStatusCode.OK, "{\"user\":\"driver@example.com\",\"password\":\"Test123!\"}");
        yield return Endpoint(HttpMethod.Post, "/api/v1/login/refresh", HttpStatusCode.OK, "{\"token\":\"refresh-token\"}");
        yield return Endpoint(HttpMethod.Post, "/api/v1/login/revoke", HttpStatusCode.NoContent, "{\"token\":\"refresh-token\"}");
        yield return Endpoint(HttpMethod.Post, "/api/v1/login/forgot-password", HttpStatusCode.NoContent, "{\"email\":\"driver@example.com\"}");
        yield return Endpoint(HttpMethod.Post, "/api/v1/login/reset-password", HttpStatusCode.NoContent, "{\"token\":\"reset-token\",\"newPassword\":\"Test123!\"}");
        yield return Endpoint(HttpMethod.Post, "/api/v1/register", HttpStatusCode.Created, "{\"name\":\"Test Driver\",\"email\":\"driver@example.com\",\"password\":\"Test123!\"}");

        yield return Endpoint(HttpMethod.Get, "/api/v1/vehicles", HttpStatusCode.OK);
        yield return Endpoint(HttpMethod.Get, $"/api/v1/vehicles/{Id}", HttpStatusCode.OK);
        yield return Endpoint(HttpMethod.Post, "/api/v1/vehicles", HttpStatusCode.Created, VehicleBody);
        yield return Endpoint(HttpMethod.Put, $"/api/v1/vehicles/{Id}", HttpStatusCode.OK, VehicleBody);
        yield return Endpoint(HttpMethod.Delete, $"/api/v1/vehicles/{Id}", HttpStatusCode.NoContent);
        yield return Endpoint(HttpMethod.Get, $"/api/v1/vehicles/{Id}/details", HttpStatusCode.OK);
        yield return Endpoint(HttpMethod.Put, $"/api/v1/vehicles/{Id}/details", HttpStatusCode.Created, "{}");
        yield return Endpoint(HttpMethod.Get, $"/api/v1/vehicles/{Id}/reminders", HttpStatusCode.OK);
        yield return Endpoint(HttpMethod.Put, $"/api/v1/vehicles/{Id}/reminders", HttpStatusCode.OK, "{}");
        yield return Endpoint(HttpMethod.Post, $"/api/v1/vehicles/{Id}/transfer", HttpStatusCode.NoContent, $"{{\"targetUserId\":\"{Id}\",\"licensePlate\":\"ABC123\"}}");
        yield return Endpoint(HttpMethod.Get, $"/api/v1/vehicles/{Id}/repairs", HttpStatusCode.OK);
        yield return Endpoint(HttpMethod.Get, $"/api/v1/vehicles/{Id}/repairs/{Id}", HttpStatusCode.OK);
        yield return Endpoint(HttpMethod.Get, $"/api/v1/vehicles/{Id}/appointments", HttpStatusCode.OK);
        yield return Endpoint(HttpMethod.Get, $"/api/v1/vehicles/{Id}/photos", HttpStatusCode.OK);
        yield return Endpoint(HttpMethod.Post, $"/api/v1/vehicles/{Id}/photos", HttpStatusCode.Created, "file");
        yield return Endpoint(HttpMethod.Delete, $"/api/v1/vehicles/{Id}/photos/{Id}", HttpStatusCode.NoContent);
        yield return Endpoint(HttpMethod.Put, $"/api/v1/vehicles/{Id}/photos/{Id}/default", HttpStatusCode.NoContent);

        yield return Endpoint(HttpMethod.Post, $"/api/v1/transfers/{Id}/accept", HttpStatusCode.NoContent);
        yield return Endpoint(HttpMethod.Delete, $"/api/v1/transfers/{Id}", HttpStatusCode.NoContent);
        yield return Endpoint(HttpMethod.Post, $"/api/v1/transfers/{Id}/reject", HttpStatusCode.NoContent);
        yield return Endpoint(HttpMethod.Get, "/api/v1/notifications", HttpStatusCode.OK);
        yield return Endpoint(HttpMethod.Get, "/api/v1/notifications/unread-count", HttpStatusCode.OK);
        yield return Endpoint(HttpMethod.Patch, $"/api/v1/notifications/{Id}/read", HttpStatusCode.NoContent);
        yield return Endpoint(HttpMethod.Patch, "/api/v1/notifications/read-all", HttpStatusCode.NoContent);
        yield return Endpoint(HttpMethod.Get, "/api/v1/users/me", HttpStatusCode.OK);
        yield return Endpoint(HttpMethod.Put, "/api/v1/users/me", HttpStatusCode.OK, "{\"name\":\"Updated Name\",\"phoneNumber\":\"+54 11 1234 5678\",\"preferredLanguage\":\"es\",\"darkMode\":true}");
        yield return Endpoint(HttpMethod.Get, "/api/v1/workshops/me", HttpStatusCode.NoContent);

        yield return Endpoint(HttpMethod.Get, "/api/v1/workshops/service-types", HttpStatusCode.OK);
        yield return Endpoint(HttpMethod.Post, "/api/v1/workshops/search", HttpStatusCode.OK, "{}");
        yield return Endpoint(HttpMethod.Get, $"/api/v1/workshops/{Id}", HttpStatusCode.OK);
        yield return Endpoint(HttpMethod.Get, $"/api/v1/workshops/{Id}/availability", HttpStatusCode.OK);
        yield return Endpoint(HttpMethod.Post, $"/api/v1/workshops/{Id}/appointments", HttpStatusCode.Created, $"{{\"vehicleId\":\"{Id}\",\"appointmentDate\":\"2027-01-15\",\"timeSlot\":\"09:00\",\"serviceType\":\"OilChange\"}}");
    }

    public static IEnumerable<object[]> ProtectedEndpoints()
    {
        yield return Endpoint(HttpMethod.Get, "/api/v1/vehicles", HttpStatusCode.Unauthorized);
        yield return Endpoint(HttpMethod.Get, $"/api/v1/vehicles/{Id}", HttpStatusCode.Unauthorized);
        yield return Endpoint(HttpMethod.Post, "/api/v1/vehicles", HttpStatusCode.Unauthorized, "{}");
        yield return Endpoint(HttpMethod.Put, $"/api/v1/vehicles/{Id}", HttpStatusCode.Unauthorized, "{}");
        yield return Endpoint(HttpMethod.Delete, $"/api/v1/vehicles/{Id}", HttpStatusCode.Unauthorized);
        yield return Endpoint(HttpMethod.Get, $"/api/v1/vehicles/{Id}/details", HttpStatusCode.Unauthorized);
        yield return Endpoint(HttpMethod.Put, $"/api/v1/vehicles/{Id}/details", HttpStatusCode.Unauthorized, "{}");
        yield return Endpoint(HttpMethod.Get, $"/api/v1/vehicles/{Id}/reminders", HttpStatusCode.Unauthorized);
        yield return Endpoint(HttpMethod.Put, $"/api/v1/vehicles/{Id}/reminders", HttpStatusCode.Unauthorized, "{}");
        yield return Endpoint(HttpMethod.Post, $"/api/v1/vehicles/{Id}/transfer", HttpStatusCode.Unauthorized, "{}");
        yield return Endpoint(HttpMethod.Get, $"/api/v1/vehicles/{Id}/repairs", HttpStatusCode.Unauthorized);
        yield return Endpoint(HttpMethod.Get, $"/api/v1/vehicles/{Id}/repairs/{Id}", HttpStatusCode.Unauthorized);
        yield return Endpoint(HttpMethod.Get, $"/api/v1/vehicles/{Id}/appointments", HttpStatusCode.Unauthorized);
        yield return Endpoint(HttpMethod.Get, $"/api/v1/vehicles/{Id}/photos", HttpStatusCode.Unauthorized);
        yield return Endpoint(HttpMethod.Post, $"/api/v1/vehicles/{Id}/photos", HttpStatusCode.Unauthorized, "file");
        yield return Endpoint(HttpMethod.Delete, $"/api/v1/vehicles/{Id}/photos/{Id}", HttpStatusCode.Unauthorized);
        yield return Endpoint(HttpMethod.Put, $"/api/v1/vehicles/{Id}/photos/{Id}/default", HttpStatusCode.Unauthorized);
        yield return Endpoint(HttpMethod.Get, "/api/v1/notifications/unread-count", HttpStatusCode.Unauthorized);
        yield return Endpoint(HttpMethod.Patch, $"/api/v1/notifications/{Id}/read", HttpStatusCode.Unauthorized);
        yield return Endpoint(HttpMethod.Patch, "/api/v1/notifications/read-all", HttpStatusCode.Unauthorized);
        yield return Endpoint(HttpMethod.Get, "/api/v1/notifications", HttpStatusCode.Unauthorized);
        yield return Endpoint(HttpMethod.Get, "/api/v1/users/me", HttpStatusCode.Unauthorized);
        yield return Endpoint(HttpMethod.Put, "/api/v1/users/me", HttpStatusCode.Unauthorized, "{\"name\":\"Updated Name\"}");
        yield return Endpoint(HttpMethod.Post, $"/api/v1/transfers/{Id}/accept", HttpStatusCode.Unauthorized, "{}");
        yield return Endpoint(HttpMethod.Delete, $"/api/v1/transfers/{Id}", HttpStatusCode.Unauthorized);
        yield return Endpoint(HttpMethod.Post, $"/api/v1/transfers/{Id}/reject", HttpStatusCode.Unauthorized);
        yield return Endpoint(HttpMethod.Post, $"/api/v1/workshops/{Id}/appointments", HttpStatusCode.Unauthorized, "{}");
    }

    [Theory]
    [MemberData(nameof(AuthenticatedEndpoints))]
    public async Task ExposeMobileApiEndpoints(
        HttpMethod method, string path, HttpStatusCode expectedStatus, string? content)
    {
        using HttpClient client = _factory.CreateClient();
        using HttpRequestMessage request = CreateRequest(method, path, content);

        HttpResponseMessage response = await client.SendAsync(request);

        Assert.Equal(expectedStatus, response.StatusCode);
    }

    [Theory]
    [MemberData(nameof(ProtectedEndpoints))]
    public async Task RequireAuthenticationForUserDataAndMutations(
        HttpMethod method, string path, HttpStatusCode expectedStatus, string? content)
    {
        using HttpClient client = _factory.CreateClient();
        client.DefaultRequestHeaders.Authorization = null;
        using HttpRequestMessage request = CreateRequest(method, path, content);

        HttpResponseMessage response = await client.SendAsync(request);

        Assert.Equal(expectedStatus, response.StatusCode);
    }

    private const string VehicleBody = "{\"brand\":\"Ford\",\"model\":\"Focus\",\"licensePlate\":\"ABC123\",\"year\":2020,\"mileage\":10000,\"type\":\"Car\"}";

    private static object[] Endpoint(HttpMethod method, string path, HttpStatusCode status, string? content = null) =>
        new object[] { method, path, status, content! };

    private static HttpRequestMessage CreateRequest(HttpMethod method, string path, string? content)
    {
        HttpRequestMessage request = new(method, path);
        if (content == "file")
        {
            MultipartFormDataContent multipart = new();
            multipart.Add(new ByteArrayContent(new byte[] { 1, 2, 3 }), "file", "vehicle.jpg");
            request.Content = multipart;
        }
        else if (content is not null)
        {
            request.Content = new StringContent(content, Encoding.UTF8, "application/json");
        }

        return request;
    }
}
