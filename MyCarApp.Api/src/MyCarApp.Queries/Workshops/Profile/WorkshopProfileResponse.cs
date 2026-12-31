namespace MyCarApp.Queries.Workshops.Profile;

public record WorkshopProfileResponse(
    Guid Id,
    string Name,
    string Address,
    string PhoneNumber,
    string Email,
    double Latitude,
    double Longitude,
    IEnumerable<string> Features);
