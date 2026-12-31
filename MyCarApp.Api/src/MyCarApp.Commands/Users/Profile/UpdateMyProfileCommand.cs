using MediatR;

namespace MyCarApp.Commands.Users.Profile;

public record UpdateMyProfileCommand(
    Guid UserId,
    string Name,
    string? PhoneNumber,
    string? PreferredLanguage = null,
    bool? DarkMode = null)
    : IRequest<UpdateMyProfileCommandResponse>;

public record UpdateMyProfileCommandResponse(
    string Id,
    string Name,
    string Email,
    string UserType,
    string? PhoneNumber,
    string PreferredLanguage,
    bool DarkMode);
