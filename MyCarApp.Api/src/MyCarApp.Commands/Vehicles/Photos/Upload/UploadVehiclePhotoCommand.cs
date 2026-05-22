using MediatR;

namespace MyCarApp.Commands.Vehicles.Photos.Upload;

public record UploadVehiclePhotoCommand(
    Guid VehicleId,
    Guid UserId,
    Stream ImageStream,
    string FileName,
    string ContentType) : IRequest<UploadVehiclePhotoCommandResponse>;
