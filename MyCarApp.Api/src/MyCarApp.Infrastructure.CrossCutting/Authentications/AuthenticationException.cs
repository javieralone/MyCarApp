namespace MyCarApp.Infrastructure.CrossCutting.Authentications;

public class AuthenticationException : Exception
{
    public AuthenticationException(string message) : base(message) { }
}
