using MediatR;

namespace MyCarApp.Commands.Vehicles.Delete;

public record DeleteVehicleCommand(Guid VehicleId, Guid UserId) : IRequest;
