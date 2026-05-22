using MyCarApp.Api;
using MyCarApp.Tests.Api;
using System.Net.Http;
using System.Threading.Tasks;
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
    public async Task GetToken()
    {
        
    }
}