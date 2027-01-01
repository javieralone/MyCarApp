using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Commands.Workshops.Vehicles.CloseWithoutService;

public record CloseWorkshopVehicleWithoutServiceCommand(
    Guid UserId,
    Guid VehicleId) : IRequest<WorkshopVehicleEntryUpdateResult>;
