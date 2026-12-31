namespace MyCarApp.Queries.Workshops.Vehicles;

public record WorkshopVehicleResponse(
    Guid Id,
    string Brand,
    string Model,
    int Year,
    string LicensePlate,
    string? Photo,
    string Status,
    DateTime EnteredAt,
    int RepairCount,
    double TotalRepairCost);
