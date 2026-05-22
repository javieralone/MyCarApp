using MediatR;

namespace MyCarApp.Commands.Vehicles.Create;

public record CreateVehicleCommand(CreateVehicleCommandRequest Request, Guid UserId)
    : IRequest<CreateVehicleCommandResponse>;
