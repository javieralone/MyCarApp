namespace MyCarApp.Queries.Repairs.List;

public record RepairResponse(
    Guid Id,
    Guid VehicleId,
    Guid? WorkshopId,
    string WorkshopName,
    string Title,
    DateTime RepairDate,
    string Description,
    double Cost,
    string? Notes
);
