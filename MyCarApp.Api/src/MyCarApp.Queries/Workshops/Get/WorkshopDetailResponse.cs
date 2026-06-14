namespace MyCarApp.Queries.Workshops.Get;

public record WorkshopDetailResponse(
    Guid Id,
    string Name,
    string Address,
    string Phone,
    string Email,
    double Rating,
    bool IsOpen,
    string? OpeningTime,
    string? ClosingTime,
    IEnumerable<string> SupportedServices,
    IEnumerable<string> Features,
    double Latitude,
    double Longitude
);
