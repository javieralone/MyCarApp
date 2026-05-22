namespace MyCarApp.Queries.Workshops.Get;

public record WorkshopDetailResponse(
    Guid Id,
    string Name,
    string Address,
    string Phone,
    string Email,
    double Rating,
    string Distance,
    bool IsOpen,
    string EstimatedWaitTime,
    double Latitude,
    double Longitude
);
