namespace MyCarApp.Queries.Workshops.Search;

public record WorkshopResponse(
    Guid Id,
    string Name,
    string Address,
    string Phone,
    double Rating,
    double DistanceKm,
    bool IsOpen,
    double Latitude,
    double Longitude
);
