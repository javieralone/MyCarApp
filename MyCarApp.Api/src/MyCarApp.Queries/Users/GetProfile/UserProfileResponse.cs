namespace MyCarApp.Queries.Users.GetProfile;

public record UserProfileResponse(
    string Id,
    string Name,
    string Email,
    string UserType,
    string? PhoneNumber,
    string PreferredLanguage,
    bool DarkMode
);
