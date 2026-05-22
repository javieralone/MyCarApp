namespace MyCarApp.Commands.Vehicles.Photos.Upload;

public record UploadVehiclePhotoCommandResponse(Guid PhotoId, string Url, bool IsDefault);
