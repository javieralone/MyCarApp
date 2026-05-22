using MediatR;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using MyCarApp.Commands.Tokens.Models;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Exceptions;
using MyCarApp.Domain.Interfaces;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace MyCarApp.Commands.Tokens;

public class LoginCommandHandler : IRequestHandler<LoginCommand, LoginCommandResponse>
{
    private readonly IUserRepository _userRepository;
    private readonly BearerAuthenticationConfiguration _bearerAuthenticationConfiguration;

    public LoginCommandHandler(
        IUserRepository userRepository,
        IOptions<BearerAuthenticationConfiguration> bearerAuthenticationConfiguration)
    {
        _userRepository = userRepository;
        _bearerAuthenticationConfiguration = bearerAuthenticationConfiguration.Value;
    }

    public async Task<LoginCommandResponse> Handle(LoginCommand request, CancellationToken cancellationToken)
    {
        User? user = await _userRepository.GetByEmailAsync(request.User, cancellationToken);

        if (user is null || !BCrypt.Net.BCrypt.Verify(request.Password, user.Password))
        {
            throw new LoginException();
        }

        string token = GenerateToken(user.Id.ToString(), user.Email);

        return new LoginCommandResponse(token);
    }

    private string GenerateToken(string userId, string email)
    {
        SymmetricSecurityKey mySecurityKey = new(Encoding.ASCII.GetBytes(_bearerAuthenticationConfiguration.SecurityKey));

        string myIssuer = _bearerAuthenticationConfiguration.Issuer;
        string myAudience = _bearerAuthenticationConfiguration.Audience;

        JwtSecurityTokenHandler tokenHandler = new();
        SecurityTokenDescriptor tokenDescriptor = new()
        {
            Subject = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.NameIdentifier, userId),
                new Claim(ClaimTypes.Email, email),
            }),
            Expires = DateTime.UtcNow.AddHours(1),
            Issuer = myIssuer,
            Audience = myAudience,
            SigningCredentials = new SigningCredentials(mySecurityKey, SecurityAlgorithms.HmacSha256)
        };

        SecurityToken token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }
}
