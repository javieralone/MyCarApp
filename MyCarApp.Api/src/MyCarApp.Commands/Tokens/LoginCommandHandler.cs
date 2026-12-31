using MediatR;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using MyCarApp.Commands.Tokens.Models;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Exceptions;
using MyCarApp.Domain.Interfaces;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using RefreshTokenEntity = MyCarApp.Domain.Entities.RefreshToken;
using UserEntity = MyCarApp.Domain.Entities.User;

namespace MyCarApp.Commands.Tokens;

public class LoginCommandHandler : IRequestHandler<LoginCommand, LoginCommandResponse>
{
    private readonly IUserRepository _userRepository;
    private readonly IRefreshTokenRepository _refreshTokenRepository;
    private readonly BearerAuthenticationConfiguration _bearerAuthenticationConfiguration;

    public LoginCommandHandler(
        IUserRepository userRepository,
        IRefreshTokenRepository refreshTokenRepository,
        IOptions<BearerAuthenticationConfiguration> bearerAuthenticationConfiguration)
    {
        _userRepository = userRepository;
        _refreshTokenRepository = refreshTokenRepository;
        _bearerAuthenticationConfiguration = bearerAuthenticationConfiguration.Value;
    }

    public async Task<LoginCommandResponse> Handle(LoginCommand request, CancellationToken cancellationToken)
    {
        UserEntity? user = await _userRepository.GetByEmailAndTypeAsync(
            request.User, request.UserType, cancellationToken);

        if (user is null || !BCrypt.Net.BCrypt.Verify(request.Password, user.Password))
        {
            throw new LoginException();
        }

        string accessToken = GenerateAccessToken(user.Id.ToString(), user.Email, user.UserType);
        string refreshToken = await GenerateAndPersistRefreshToken(user.Id, cancellationToken);

        return new LoginCommandResponse(
            accessToken,
            refreshToken,
            user.Id.ToString(),
            user.Name,
            user.Email,
            user.UserType.ToString(),
            user.PreferredLanguage,
            user.DarkMode);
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

    private async Task<string> GenerateAndPersistRefreshToken(Guid userId, CancellationToken cancellationToken)
    {
        string tokenValue = Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));

        var refreshToken = new RefreshTokenEntity
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Token = tokenValue,
            ExpiresAt = DateTime.UtcNow.AddDays(30),
            IsRevoked = false,
            CreatedAt = DateTime.UtcNow,
        };

        await _refreshTokenRepository.AddAsync(refreshToken, cancellationToken);
        return tokenValue;
    }
}
