using MediatR;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using MyCarApp.Commands.Tokens.Models;
using MyCarApp.Commands.Tokens.RefreshToken.Models;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Exceptions;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace MyCarApp.Commands.Tokens.RefreshToken;

public class RefreshTokenCommandHandler : IRequestHandler<RefreshTokenCommand, RefreshTokenCommandResponse>
{
    private readonly IRefreshTokenRepository _refreshTokenRepository;
    private readonly IUserRepository _userRepository;
    private readonly BearerAuthenticationConfiguration _bearerAuthenticationConfiguration;

    public RefreshTokenCommandHandler(
        IRefreshTokenRepository refreshTokenRepository,
        IUserRepository userRepository,
        IOptions<BearerAuthenticationConfiguration> bearerAuthenticationConfiguration)
    {
        _refreshTokenRepository = refreshTokenRepository;
        _userRepository = userRepository;
        _bearerAuthenticationConfiguration = bearerAuthenticationConfiguration.Value;
    }

    public async Task<RefreshTokenCommandResponse> Handle(RefreshTokenCommand request, CancellationToken cancellationToken)
    {
        Domain.Entities.RefreshToken? existing = await _refreshTokenRepository.GetByTokenAsync(request.Token, cancellationToken);

        if (existing is null || !existing.IsActive)
            throw new InvalidRefreshTokenException();

        User? user = await _userRepository.GetByIdAsync(existing.UserId, cancellationToken);

        if (user is null)
            throw new InvalidRefreshTokenException();

        // Rotate: revoke old token and issue a new one
        await _refreshTokenRepository.RevokeAsync(existing, cancellationToken);

        string newRefreshTokenValue = Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));
        var newRefreshToken = new Domain.Entities.RefreshToken
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            Token = newRefreshTokenValue,
            ExpiresAt = DateTime.UtcNow.AddDays(30),
            IsRevoked = false,
            CreatedAt = DateTime.UtcNow,
        };

        await _refreshTokenRepository.AddAsync(newRefreshToken, cancellationToken);

        string accessToken = GenerateAccessToken(user.Id.ToString(), user.Email, user.UserType);

        return new RefreshTokenCommandResponse(accessToken, newRefreshTokenValue);
    }

    private string GenerateAccessToken(string userId, string email, UserType userType)
    {
        SymmetricSecurityKey mySecurityKey = new(Encoding.ASCII.GetBytes(_bearerAuthenticationConfiguration.SecurityKey));

        JwtSecurityTokenHandler tokenHandler = new();
        SecurityTokenDescriptor tokenDescriptor = new()
        {
            Subject = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.NameIdentifier, userId),
                new Claim(ClaimTypes.Email, email),
                new Claim(ClaimTypes.Role, userType.ToString()),
            }),
            Expires = DateTime.UtcNow.AddMinutes(15),
            Issuer = _bearerAuthenticationConfiguration.Issuer,
            Audience = _bearerAuthenticationConfiguration.Audience,
            SigningCredentials = new SigningCredentials(mySecurityKey, SecurityAlgorithms.HmacSha256)
        };

        SecurityToken token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }
}
