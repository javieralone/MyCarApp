using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Users.Profile;

public class UpdateMyProfileCommandHandler
    : IRequestHandler<UpdateMyProfileCommand, UpdateMyProfileCommandResponse>
{
    private readonly IUserRepository _userRepository;

    public UpdateMyProfileCommandHandler(IUserRepository userRepository) =>
        _userRepository = userRepository;

    public async Task<UpdateMyProfileCommandResponse> Handle(
        UpdateMyProfileCommand request, CancellationToken cancellationToken)
    {
        User? user = await _userRepository.GetByIdAsync(request.UserId, cancellationToken);
        if (user is null)
            throw new KeyNotFoundException($"User {request.UserId} not found.");

        user.Name = request.Name.Trim();
        user.PhoneNumber = string.IsNullOrWhiteSpace(request.PhoneNumber)
            ? null
            : request.PhoneNumber.Trim();
        if (request.PreferredLanguage is not null)
            user.PreferredLanguage = request.PreferredLanguage.Trim().ToLowerInvariant();
        if (request.DarkMode.HasValue)
            user.DarkMode = request.DarkMode.Value;

        await _userRepository.UpdateAsync(user, cancellationToken);

        return new UpdateMyProfileCommandResponse(
            user.Id.ToString(),
            user.Name,
            user.Email,
            user.UserType.ToString(),
            user.PhoneNumber,
            user.PreferredLanguage,
            user.DarkMode);
    }
}
