using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Commands.Workshops.Profile;

public record SaveMyWorkshopProfileCommand(
    Guid UserId,
    string Name,
    string Address,
    string PhoneNumber,
    double Latitude,
    double Longitude,
    IReadOnlyList<WorkshopServices>? Features = null,
    VehicleType? VehicleType = null,
    IReadOnlyList<string>? SupportedBrands = null) : IRequest<SaveMyWorkshopProfileCommandResponse>;

public record SaveMyWorkshopProfileCommandResponse(
    Guid Id,
    string Name,
    string Address,
    string PhoneNumber,
    string Email,
    double Latitude,
    double Longitude,
    IReadOnlyList<string> Features,
    VehicleType? VehicleType,
    IReadOnlyList<string> SupportedBrands);
