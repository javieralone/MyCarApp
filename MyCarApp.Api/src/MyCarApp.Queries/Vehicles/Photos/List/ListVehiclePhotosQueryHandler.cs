using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Queries.Vehicles.Photos;

namespace MyCarApp.Queries.Vehicles.Photos.List;

public class ListVehiclePhotosQueryHandler : IRequestHandler<ListVehiclePhotosQuery, IEnumerable<VehiclePhotoResponse>>
{
    private readonly IVehicleRepository _vehicleRepository;
    private readonly IVehiclePhotoRepository _vehiclePhotoRepository;

    public ListVehiclePhotosQueryHandler(
        IVehicleRepository vehicleRepository,
        IVehiclePhotoRepository vehiclePhotoRepository)
    {
        _vehicleRepository = vehicleRepository;
        _vehiclePhotoRepository = vehiclePhotoRepository;
    }

    public async Task<IEnumerable<VehiclePhotoResponse>> Handle(
        ListVehiclePhotosQuery request,
        CancellationToken cancellationToken)
    {
        Vehicle? vehicle = await _vehicleRepository.GetByIdAsync(request.VehicleId, request.UserId, cancellationToken);

        if (vehicle is null)
        {
            throw new KeyNotFoundException($"Vehicle {request.VehicleId} not found.");
        }

        IEnumerable<VehiclePhoto> photos = await _vehiclePhotoRepository
            .GetByVehicleIdAsync(request.VehicleId, cancellationToken);

        return photos.Select(p => new VehiclePhotoResponse(p.Id, p.Url, p.IsDefault));
    }
}
