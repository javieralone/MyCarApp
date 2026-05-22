using MediatR;

namespace MyCarApp.Commands.Vehicles.Update;

public record UpdateVehicleCommand(Guid VehicleId, UpdateVehicleCommandRequest Request, Guid UserId)
    : IRequest<UpdateVehicleCommandResponse>;
