using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Commands.Workshops.Vehicles.UpdateStatus;

public record UpdateWorkshopVehicleStatusCommand(
    Guid UserId,
    Guid VehicleId,
    VehicleStatus Status) : IRequest<WorkshopVehicleEntryUpdateResult>;
