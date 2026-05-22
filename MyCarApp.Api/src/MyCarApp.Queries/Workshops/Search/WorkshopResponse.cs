namespace MyCarApp.Queries.Workshops.Search;

public record WorkshopResponse(
    Guid Id,
    string Name,
    string Address,
    string Phone,
    double Rating,
    string Distance,
    bool IsOpen,
    string EstimatedWaitTime,
    double Latitude,
    double Longitude
);
