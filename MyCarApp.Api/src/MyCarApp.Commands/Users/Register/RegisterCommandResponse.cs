namespace MyCarApp.Commands.Users.Register;

public record RegisterCommandResponse(
    string AccessToken,
    string RefreshToken,
    string UserId,
    string Name,
    string Email,
    string UserType,
    string PreferredLanguage,
    bool DarkMode);
