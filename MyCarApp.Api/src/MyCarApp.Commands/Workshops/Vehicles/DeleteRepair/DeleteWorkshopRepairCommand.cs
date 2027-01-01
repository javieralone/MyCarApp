using MediatR;

namespace MyCarApp.Commands.Workshops.Vehicles.DeleteRepair;

public record DeleteWorkshopRepairCommand(
    Guid UserId,
    Guid VehicleId,
    Guid RepairId) : IRequest<bool>;
