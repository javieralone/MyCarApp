using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Commands.Workshops.Vehicles;

public record IntakeWorkshopVehicleCommand(Guid UserId, string LicensePlate)
    : IRequest<IntakeWorkshopVehicleResult?>;

public record WorkshopVehicleIntakeResponse(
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

public record IntakeWorkshopVehicleResult(WorkshopVehicleIntakeResponse Vehicle, bool Created);
