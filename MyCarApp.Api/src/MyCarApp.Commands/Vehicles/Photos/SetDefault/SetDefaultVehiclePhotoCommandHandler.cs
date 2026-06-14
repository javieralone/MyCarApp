using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Vehicles.Photos.SetDefault;

public class SetDefaultVehiclePhotoCommandHandler : IRequestHandler<SetDefaultVehiclePhotoCommand, bool>
{
    private readonly IVehicleRepository _vehicleRepository;
    private readonly IVehiclePhotoRepository _vehiclePhotoRepository;

    public SetDefaultVehiclePhotoCommandHandler(
        IVehicleRepository vehicleRepository,
        IVehiclePhotoRepository vehiclePhotoRepository)
    {
        _vehicleRepository = vehicleRepository;
        _vehiclePhotoRepository = vehiclePhotoRepository;
    }

    public async Task<bool> Handle(SetDefaultVehiclePhotoCommand request, CancellationToken cancellationToken)
    {
        VehiclePhoto? newDefault = await _vehiclePhotoRepository.GetByIdAsync(request.PhotoId, cancellationToken);

        if (newDefault is null)
        {
            throw new KeyNotFoundException($"Photo {request.PhotoId} not found.");
        }

        if (newDefault.VehicleId != request.VehicleId || newDefault.UserId != request.UserId)
        {
            throw new UnauthorizedAccessException("You do not have permission to update this photo.");
        }

        IEnumerable<VehiclePhoto> allPhotos = await _vehiclePhotoRepository
            .GetByVehicleIdAsync(request.VehicleId, cancellationToken);

        List<VehiclePhoto> toUpdate = allPhotos
            .Where(p => p.IsDefault && p.Id != request.PhotoId)
            .ToList();

        foreach (VehiclePhoto photo in toUpdate)
        {
            photo.UnsetDefault();
        }

        if (toUpdate.Count > 0)
        {
            await _vehiclePhotoRepository.UpdateRangeAsync(toUpdate, cancellationToken);
        }

        newDefault.SetAsDefault();
        await _vehiclePhotoRepository.UpdateAsync(newDefault, cancellationToken);

        Vehicle? vehicle = await _vehicleRepository.GetByIdAsync(request.VehicleId, request.UserId, cancellationToken);
        if (vehicle is not null)
        {
            vehicle.Update(vehicle.Brand, vehicle.Model, vehicle.LicensePlate,
                vehicle.Alias, newDefault.Url, vehicle.Year, vehicle.Mileage, vehicle.Type);
            await _vehicleRepository.UpdateAsync(vehicle, cancellationToken);
        }

        return true;
    }
}
