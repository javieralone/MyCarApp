using MediatR;

namespace MyCarApp.Commands.Vehicles.Photos.Delete;

public record DeleteVehiclePhotoCommand(Guid PhotoId, Guid VehicleId, Guid UserId) : IRequest<bool>;
