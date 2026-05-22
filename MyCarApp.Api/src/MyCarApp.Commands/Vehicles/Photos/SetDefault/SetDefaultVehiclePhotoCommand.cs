using MediatR;

namespace MyCarApp.Commands.Vehicles.Photos.SetDefault;

public record SetDefaultVehiclePhotoCommand(Guid PhotoId, Guid VehicleId, Guid UserId) : IRequest<bool>;
