namespace MyCarApp.Queries.Repairs.List;

public record RepairSummaryResponse(
    Guid Id,
    string Title,
    string WorkshopName,
    DateTime RepairDate,
    int? Mileage
);
