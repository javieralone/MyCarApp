using MediatR;

namespace MyCarApp.Commands.VehicleDetails.Save;

public record SaveVehicleDetailsCommand(Guid VehicleId, Guid UserId, SaveVehicleDetailsCommandRequest Request)
    : IRequest<SaveVehicleDetailsCommandResponse>;
