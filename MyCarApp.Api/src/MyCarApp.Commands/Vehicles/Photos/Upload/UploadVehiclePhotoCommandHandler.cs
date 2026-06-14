using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Vehicles.Photos.Upload;

public class UploadVehiclePhotoCommandHandler : IRequestHandler<UploadVehiclePhotoCommand, UploadVehiclePhotoCommandResponse>
{
    private readonly IVehicleRepository _vehicleRepository;
    private readonly IVehiclePhotoRepository _vehiclePhotoRepository;
    private readonly IPhotoStorageService _photoStorageService;

    public UploadVehiclePhotoCommandHandler(
        IVehicleRepository vehicleRepository,
        IVehiclePhotoRepository vehiclePhotoRepository,
        IPhotoStorageService photoStorageService)
    {
        _vehicleRepository = vehicleRepository;
        _vehiclePhotoRepository = vehiclePhotoRepository;
        _photoStorageService = photoStorageService;
    }

    public async Task<UploadVehiclePhotoCommandResponse> Handle(
        UploadVehiclePhotoCommand request,
        CancellationToken cancellationToken)
    {
        Vehicle? vehicle = await _vehicleRepository.GetByIdAsync(request.VehicleId, request.UserId, cancellationToken);

        if (vehicle is null)
        {
            throw new KeyNotFoundException($"Vehicle {request.VehicleId} not found.");
        }

        string extension = Path.GetExtension(request.FileName);
        string uniqueFileName = $"{Guid.NewGuid()}{extension}";

        string url = await _photoStorageService.SaveAsync(
            request.ImageStream, uniqueFileName, request.VehicleId, cancellationToken);

        IEnumerable<VehiclePhoto> existingPhotos = await _vehiclePhotoRepository
            .GetByVehicleIdAsync(request.VehicleId, cancellationToken);

        bool isFirstPhoto = !existingPhotos.Any();

        VehiclePhoto photo = VehiclePhoto.Create(
            vehicleId: request.VehicleId,
            userId: request.UserId,
            fileName: uniqueFileName,
            url: url,
            isDefault: isFirstPhoto);

        await _vehiclePhotoRepository.AddAsync(photo, cancellationToken);

        if (isFirstPhoto)
        {
            vehicle.Update(vehicle.Brand, vehicle.Model, vehicle.LicensePlate,
                vehicle.Alias, url, vehicle.Year, vehicle.Mileage, vehicle.Type);
            await _vehicleRepository.UpdateAsync(vehicle, cancellationToken);
        }

        return new UploadVehiclePhotoCommandResponse(photo.Id, photo.Url, photo.IsDefault);
    }
}
