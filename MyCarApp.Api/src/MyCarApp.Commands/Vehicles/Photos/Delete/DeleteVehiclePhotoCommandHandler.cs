using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Vehicles.Photos.Delete;

public class DeleteVehiclePhotoCommandHandler : IRequestHandler<DeleteVehiclePhotoCommand, bool>
{
    private readonly IVehicleRepository _vehicleRepository;
    private readonly IVehiclePhotoRepository _vehiclePhotoRepository;
    private readonly IPhotoStorageService _photoStorageService;

    public DeleteVehiclePhotoCommandHandler(
        IVehicleRepository vehicleRepository,
        IVehiclePhotoRepository vehiclePhotoRepository,
        IPhotoStorageService photoStorageService)
    {
        _vehicleRepository = vehicleRepository;
        _vehiclePhotoRepository = vehiclePhotoRepository;
        _photoStorageService = photoStorageService;
    }

    public async Task<bool> Handle(DeleteVehiclePhotoCommand request, CancellationToken cancellationToken)
    {
        VehiclePhoto? photo = await _vehiclePhotoRepository.GetByIdAsync(request.PhotoId, cancellationToken);

        if (photo is null)
        {
            throw new KeyNotFoundException($"Photo {request.PhotoId} not found.");
        }

        if (photo.VehicleId != request.VehicleId || photo.UserId != request.UserId)
            throw new UnauthorizedAccessException("You do not have permission to delete this photo.");

        await _photoStorageService.DeleteAsync(photo.FileName, photo.VehicleId, cancellationToken);
        await _vehiclePhotoRepository.DeleteAsync(photo, cancellationToken);

        if (photo.IsDefault)
        {
            IEnumerable<VehiclePhoto> remaining = await _vehiclePhotoRepository
                .GetByVehicleIdAsync(request.VehicleId, cancellationToken);

            VehiclePhoto? newDefault = remaining.FirstOrDefault();

            if (newDefault is not null)
            {
                newDefault.SetAsDefault();
                await _vehiclePhotoRepository.UpdateAsync(newDefault, cancellationToken);

                Vehicle? vehicle = await _vehicleRepository.GetByIdAsync(request.VehicleId, request.UserId, cancellationToken);
                if (vehicle is not null)
                {
                    vehicle.Update(vehicle.Brand, vehicle.Model, vehicle.LicensePlate,
                        vehicle.Alias, newDefault.Url, vehicle.Year, vehicle.Mileage, vehicle.Type);
                    await _vehicleRepository.UpdateAsync(vehicle, cancellationToken);
                }
            }
            else
            {
                Vehicle? vehicle = await _vehicleRepository.GetByIdAsync(request.VehicleId, request.UserId, cancellationToken);
                if (vehicle is not null)
                {
                    vehicle.Update(vehicle.Brand, vehicle.Model, vehicle.LicensePlate,
                        vehicle.Alias, null, vehicle.Year, vehicle.Mileage, vehicle.Type);
                    await _vehicleRepository.UpdateAsync(vehicle, cancellationToken);
                }
            }
        }

        return true;
    }
}
