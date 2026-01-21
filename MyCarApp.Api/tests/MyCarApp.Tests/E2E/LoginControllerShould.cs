using eApps.PowerApps.Connector.Commands.Tokens.Models;
using FluentAssertions;
using Newtonsoft.Json;
using System.Net;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;
using MyCarApp.Api;
using MyCarApp.Commands.Login.Models;
using MyCarApp.Tests.Api;
using Xunit;

namespace MyCarApp.Tests.E2E;

[Collection("IntegrationTests")]
public class LoginControllerShould : IClassFixture<CustomWebApplicationFactory<Startup>>
{
    private readonly CustomWebApplicationFactory<Startup> _factory;
    private readonly HttpClient _client;

    public LoginControllerShould(CustomWebApplicationFactory<Startup> factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
    }
    [Fact]
    public async Task GetTokenRefis()
    {
        // Arrange
        string user = "TestUser";
        string password = "123456789";

        var request = new LoginCommandRequest(user, password);

        // Act
        var clientResponse = await _client.PostAsync($"api/v1/Login", new StringContent(JsonConvert.SerializeObject(request), Encoding.UTF8, "application/json"));

        // Assert
        clientResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        var json = await clientResponse.Content.ReadAsStringAsync();
        var result = JsonConvert.DeserializeObject<LoginCommandResponse>(json);

        result.AccessToken.Should().NotBeNullOrEmpty();
    }
}