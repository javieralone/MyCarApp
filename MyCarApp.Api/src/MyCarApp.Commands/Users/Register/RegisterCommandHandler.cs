using MediatR;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using MyCarApp.Commands.Tokens.Models;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Exceptions;
using MyCarApp.Domain.Interfaces;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace MyCarApp.Commands.Users.Register;

public class RegisterCommandHandler : IRequestHandler<RegisterCommand, RegisterCommandResponse>
{
    private readonly IUserRepository _userRepository;
    private readonly IRefreshTokenRepository _refreshTokenRepository;
    private readonly BearerAuthenticationConfiguration _bearerConfig;

    public RegisterCommandHandler(
        IUserRepository userRepository,
        IRefreshTokenRepository refreshTokenRepository,
        IOptions<BearerAuthenticationConfiguration> bearerConfig)
    {
        _userRepository = userRepository;
        _refreshTokenRepository = refreshTokenRepository;
        _bearerConfig = bearerConfig.Value;
    }

    public async Task<RegisterCommandResponse> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        User? existing = await _userRepository.GetByEmailAndTypeAsync(
            request.Email, request.UserType, cancellationToken);
        if (existing is not null)
            throw new UserAlreadyExistsException();

        User user = new()
        {
            Name = request.Name,
            Email = request.Email,
            Password = BCrypt.Net.BCrypt.HashPassword(request.Password),
            UserType = request.UserType,
            CreationTime = DateTime.UtcNow,
        };

        await _userRepository.AddAsync(user, cancellationToken);

        string accessToken = GenerateAccessToken(user.Id.ToString(), user.Email, user.UserType);
        string refreshToken = await GenerateAndPersistRefreshToken(user.Id, cancellationToken);

        return new RegisterCommandResponse(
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
        SymmetricSecurityKey securityKey = new(Encoding.ASCII.GetBytes(_bearerConfig.SecurityKey));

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
            Issuer = _bearerConfig.Issuer,
            Audience = _bearerConfig.Audience,
            SigningCredentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256)
        };

        SecurityToken token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }

    private async Task<string> GenerateAndPersistRefreshToken(Guid userId, CancellationToken cancellationToken)
    {
        string tokenValue = Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));

        var refreshToken = new RefreshToken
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
