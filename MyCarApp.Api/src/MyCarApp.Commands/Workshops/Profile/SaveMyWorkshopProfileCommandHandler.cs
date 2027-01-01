using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Workshops.Profile;

public class SaveMyWorkshopProfileCommandHandler
    : IRequestHandler<SaveMyWorkshopProfileCommand, SaveMyWorkshopProfileCommandResponse>
{
    private readonly IWorkshopRepository _workshopRepository;
    private readonly IUserRepository _userRepository;

    public SaveMyWorkshopProfileCommandHandler(
        IWorkshopRepository workshopRepository,
        IUserRepository userRepository)
    {
        _workshopRepository = workshopRepository;
        _userRepository = userRepository;
    }

    public async Task<SaveMyWorkshopProfileCommandResponse> Handle(
        SaveMyWorkshopProfileCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByIdAsync(request.UserId, cancellationToken);
        if (user is null)
            throw new KeyNotFoundException($"User {request.UserId} not found.");

        var workshop = await _workshopRepository.GetByOwnerUserIdAsync(request.UserId, cancellationToken);
        if (workshop is null)
        {
            workshop = Workshop.Create(
                request.Name, request.Address, request.PhoneNumber, user.Email,
                request.Latitude, request.Longitude, request.UserId);
            workshop.VehicleType = request.VehicleType;
            workshop.SupportedBrands = SerializeBrands(request.SupportedBrands);
            workshop.Features = SerializeFeatures(request.Features);
            await _workshopRepository.AddAsync(workshop, cancellationToken);
        }
        else
        {
            workshop.UpdateDetails(
                request.Name, request.Address, request.PhoneNumber, user.Email,
                request.Latitude, request.Longitude);
            workshop.VehicleType = request.VehicleType;
            workshop.SupportedBrands = SerializeBrands(request.SupportedBrands);
            if (request.Features is not null)
                workshop.Features = SerializeFeatures(request.Features);
            await _workshopRepository.UpdateAsync(workshop, cancellationToken);
        }

        return new SaveMyWorkshopProfileCommandResponse(
            workshop.Id,
            workshop.Name,
            workshop.Address,
            workshop.PhoneNumber,
            workshop.Email,
            workshop.Latitude,
            workshop.Longitude,
            ParseFeatures(workshop.Features),
            workshop.VehicleType,
            ParseBrands(workshop.SupportedBrands));
    }

    private static string? SerializeFeatures(IReadOnlyList<WorkshopServices>? features) =>
        features is null ? null : string.Join(',', features.Distinct());

    private static string? SerializeBrands(IReadOnlyList<string>? brands) =>
        brands is null
            ? null
            : string.Join(',', brands.Select(brand => brand.Trim()).Distinct(StringComparer.OrdinalIgnoreCase));

    private static IReadOnlyList<string> ParseFeatures(string? features) =>
        string.IsNullOrWhiteSpace(features)
            ? []
            : features.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .Distinct()
                .ToArray();

    private static IReadOnlyList<string> ParseBrands(string? brands) =>
        string.IsNullOrWhiteSpace(brands)
            ? []
            : brands.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToArray();
}
