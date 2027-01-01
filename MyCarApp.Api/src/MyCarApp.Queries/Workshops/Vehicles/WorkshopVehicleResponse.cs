using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Queries.Workshops.Vehicles;

public record WorkshopVehicleResponse(
    Guid Id,
    string Brand,
    string Model,
    int Year,
    string LicensePlate,
    string? Photo,
    VehicleStatus Status,
    DateTime EnteredAt,
    int RepairCount,
    double TotalRepairCost);
