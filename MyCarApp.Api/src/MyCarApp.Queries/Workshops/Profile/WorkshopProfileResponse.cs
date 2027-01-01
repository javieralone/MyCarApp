using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Queries.Workshops.Profile;

public record WorkshopProfileResponse(
    Guid Id,
    string Name,
    string Address,
    string PhoneNumber,
    string Email,
    double Latitude,
    double Longitude,
    IEnumerable<string> Features,
    VehicleType? VehicleType,
    IEnumerable<string> SupportedBrands);
