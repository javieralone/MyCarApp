namespace MyCarApp.Queries.Repairs.List;

public record RepairResponse(
    Guid Id,
    Guid VehicleId,
    Guid? WorkshopId,
    string WorkshopName,
    string WorkshopPhone,
    string WorkshopAddress,
    string Title,
    DateTime RepairDate,
    string Description,
    int? Mileage,
    double Cost,
    string? Notes
);
