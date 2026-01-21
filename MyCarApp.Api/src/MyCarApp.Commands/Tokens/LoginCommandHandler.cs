using MediatR;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using MyCarApp.Commands.Tokens.Models;
using MyCarApp.Domain.Exceptions;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace MyCarApp.Commands.Tokens;

public class LoginCommandHandler : IRequestHandler<LoginCommand, LoginCommandResponse>
{
    private readonly LoginConfiguration _tokenConfiguration;
    private readonly BearerAuthenticationConfiguration _bearerAuthenticationConfiguration;
    public LoginCommandHandler(IOptions<LoginConfiguration> tokenConfiguration,
        IOptions<BearerAuthenticationConfiguration> bearerAuthenticationConfiguration)
    {
        _tokenConfiguration = tokenConfiguration.Value;
        _bearerAuthenticationConfiguration = bearerAuthenticationConfiguration.Value;
    }

    public async Task<LoginCommandResponse> Handle(LoginCommand request, CancellationToken cancellationToken)
    {
        if (request.User != _tokenConfiguration.User
            || request.Password != _tokenConfiguration.Password)
        {
            throw new LoginException();
        }

        var token = GenerateToken();

        return new LoginCommandResponse(token);
    }

    private string GenerateToken()
    {
        var mySecurityKey = new SymmetricSecurityKey(Encoding.ASCII.GetBytes(_bearerAuthenticationConfiguration.SecurityKey));

        var myIssuer = _bearerAuthenticationConfiguration.Issuer;
        var myAudience = _bearerAuthenticationConfiguration.Audience;

        var tokenHandler = new JwtSecurityTokenHandler();
        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Expires = DateTime.UtcNow.AddHours(1),
            Issuer = myIssuer,
            Audience = myAudience,
            SigningCredentials = new SigningCredentials(mySecurityKey, SecurityAlgorithms.HmacSha256)
        };

        var token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }
}
