using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Queries.VehicleDetails.Get;

public class GetVehicleDetailsQueryHandler : IRequestHandler<GetVehicleDetailsQuery, VehicleDetailsResponse?>
{
    private readonly IVehicleDetailsRepository _vehicleDetailsRepository;
    private readonly IVehicleRepository _vehicleRepository;

    public GetVehicleDetailsQueryHandler(
        IVehicleDetailsRepository vehicleDetailsRepository,
        IVehicleRepository vehicleRepository)
    {
        _vehicleDetailsRepository = vehicleDetailsRepository;
        _vehicleRepository = vehicleRepository;
    }

    public async Task<VehicleDetailsResponse?> Handle(GetVehicleDetailsQuery request, CancellationToken cancellationToken)
    {
        Vehicle? vehicle = await _vehicleRepository.GetByIdAsync(request.VehicleId, request.UserId, cancellationToken);
        if (vehicle is null)
        {
            throw new KeyNotFoundException($"Vehicle {request.VehicleId} not found.");
        }

        Domain.Entities.VehicleDetails? details = await _vehicleDetailsRepository
            .GetByVehicleIdAsync(request.VehicleId, cancellationToken);

        if (details is null)
        {
            return null;
        }

        return new VehicleDetailsResponse(
            Id: details.Id,
            VehicleId: details.VehicleId,
            ChasisNumber: details.ChasisNumber,
            EngineNumber: details.EngineNumber,
            OilType: details.OilType,
            OilSAE: details.OilSAE,
            AirPressure: details.AirPressure,
            FuelType: details.FuelType,
            TransmissionType: details.TransmissionType);
    }
}
