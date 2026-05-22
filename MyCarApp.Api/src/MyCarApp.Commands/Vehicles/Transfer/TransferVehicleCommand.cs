using MediatR;

namespace MyCarApp.Commands.Vehicles.Transfer;

public record TransferVehicleCommand(Guid VehicleId, Guid UserId, TransferVehicleCommandRequest Request)
    : IRequest<bool>;
