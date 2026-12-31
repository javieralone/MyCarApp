namespace MyCarApp.Commands.Tokens.Models;

public record LoginCommandResponse(
    string AccessToken,
    string RefreshToken,
    string UserId,
    string Name,
    string Email,
    string UserType,
    string PreferredLanguage,
    bool DarkMode);
