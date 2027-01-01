using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;
using MediatR;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Queries.Workshops.Profile;

public class GetMyWorkshopProfileQueryHandler : IRequestHandler<GetMyWorkshopProfileQuery, WorkshopProfileResponse?>
{
    private readonly IWorkshopRepository _workshopRepository;
    private readonly IUserRepository _userRepository;

    public GetMyWorkshopProfileQueryHandler(
        IWorkshopRepository workshopRepository,
        IUserRepository userRepository)
    {
        _workshopRepository = workshopRepository;
        _userRepository = userRepository;
    }

    public async Task<WorkshopProfileResponse?> Handle(GetMyWorkshopProfileQuery request, CancellationToken cancellationToken)
    {
        var workshop = await _workshopRepository.GetByOwnerUserIdAsync(request.UserId, cancellationToken);
        if (workshop is null)
            return null;

        User? user = await _userRepository.GetByIdAsync(request.UserId, cancellationToken);
        if (user is null)
            throw new KeyNotFoundException($"User {request.UserId} not found.");

        string[] features = string.IsNullOrWhiteSpace(workshop.Features)
            ? []
            : workshop.Features.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

        return new WorkshopProfileResponse(
            workshop.Id,
            workshop.Name,
            workshop.Address,
            workshop.PhoneNumber,
            user.Email,
            workshop.Latitude,
            workshop.Longitude,
            features,
            workshop.VehicleType,
            string.IsNullOrWhiteSpace(workshop.SupportedBrands)
                ? []
                : workshop.SupportedBrands.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries));
    }
}
