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

namespace MyCarApp.Commands.Users.Register;

public class RegisterCommandHandler : IRequestHandler<RegisterCommand, RegisterCommandResponse>
{
    private readonly IUserRepository _userRepository;
    private readonly BearerAuthenticationConfiguration _bearerConfig;

    public RegisterCommandHandler(
        IUserRepository userRepository,
        IOptions<BearerAuthenticationConfiguration> bearerConfig)
    {
        _userRepository = userRepository;
        _bearerConfig = bearerConfig.Value;
    }

    public async Task<RegisterCommandResponse> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        User? existing = await _userRepository.GetByEmailAsync(request.Email, cancellationToken);
        if (existing is not null)
        {
            throw new UserAlreadyExistsException();
        }

        User user = new()
        {
            Name = request.Name,
            Email = request.Email,
            Password = BCrypt.Net.BCrypt.HashPassword(request.Password),
            CreationTime = DateTime.UtcNow,
        };

        await _userRepository.AddAsync(user, cancellationToken);

        string token = GenerateToken(user.Id.ToString(), user.Email);

        return new RegisterCommandResponse(token, user.Id.ToString(), user.Name, user.Email);
    }

    private string GenerateToken(string userId, string email)
    {
        SymmetricSecurityKey securityKey = new(Encoding.ASCII.GetBytes(_bearerConfig.SecurityKey));

        JwtSecurityTokenHandler tokenHandler = new();
        SecurityTokenDescriptor tokenDescriptor = new()
        {
            Subject = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.NameIdentifier, userId),
                new Claim(ClaimTypes.Email, email),
            }),
            Expires = DateTime.UtcNow.AddHours(1),
            Issuer = _bearerConfig.Issuer,
            Audience = _bearerConfig.Audience,
            SigningCredentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256)
        };

        SecurityToken token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }
}
