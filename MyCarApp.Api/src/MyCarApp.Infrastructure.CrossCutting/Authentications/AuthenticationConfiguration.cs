namespace MyCarApp.Infrastructure.CrossCutting.Authentications;

public class AuthenticationConfiguration
{
    public string SecurityKey { get; set; }
    public string Issuer { get; set; }
    public string Audience { get; set; }
}
