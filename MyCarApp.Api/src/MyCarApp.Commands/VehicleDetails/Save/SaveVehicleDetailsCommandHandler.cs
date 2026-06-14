using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using VehicleDetailsEntity = MyCarApp.Domain.Entities.VehicleDetails;

namespace MyCarApp.Commands.VehicleDetails.Save;

public class SaveVehicleDetailsCommandHandler : IRequestHandler<SaveVehicleDetailsCommand, SaveVehicleDetailsCommandResponse>
{
    private readonly IVehicleDetailsRepository _vehicleDetailsRepository;
    private readonly IVehicleRepository _vehicleRepository;

    public SaveVehicleDetailsCommandHandler(
        IVehicleDetailsRepository vehicleDetailsRepository,
        IVehicleRepository vehicleRepository)
    {
        _vehicleDetailsRepository = vehicleDetailsRepository;
        _vehicleRepository = vehicleRepository;
    }

    public async Task<SaveVehicleDetailsCommandResponse> Handle(
        SaveVehicleDetailsCommand request, CancellationToken cancellationToken)
    {
        Vehicle? vehicle = await _vehicleRepository.GetByIdAsync(request.VehicleId, request.UserId, cancellationToken);
        if (vehicle is null)
        {
            throw new KeyNotFoundException($"Vehicle {request.VehicleId} not found.");
        }

        VehicleDetailsEntity? existing = await _vehicleDetailsRepository
            .GetByVehicleIdAsync(request.VehicleId, cancellationToken);

        if (existing is null)
        {
            VehicleDetailsEntity newDetails = VehicleDetailsEntity.Create(request.VehicleId);
            newDetails.Update(
                request.Request.ChasisNumber,
                request.Request.EngineNumber,
                request.Request.OilType,
                request.Request.OilSAE,
                request.Request.AirPressure,
                request.Request.FuelType,
                request.Request.TransmissionType,
                request.Request.AcRefrigerantCode);
            await _vehicleDetailsRepository.UpsertAsync(newDetails, cancellationToken);
            existing = newDetails;
        }
        else
        {
            existing.Update(
                request.Request.ChasisNumber,
                request.Request.EngineNumber,
                request.Request.OilType,
                request.Request.OilSAE,
                request.Request.AirPressure,
                request.Request.FuelType,
                request.Request.TransmissionType,
                request.Request.AcRefrigerantCode);
            await _vehicleDetailsRepository.UpsertAsync(existing, cancellationToken);
        }

        return new SaveVehicleDetailsCommandResponse(
            Id: existing.Id,
            VehicleId: existing.VehicleId,
            ChasisNumber: existing.ChasisNumber,
            EngineNumber: existing.EngineNumber,
            OilType: existing.OilType?.ToString(),
            OilSAE: existing.OilSAE,
            AirPressure: existing.AirPressure,
            FuelType: existing.FuelType,
            TransmissionType: existing.TransmissionType,
            AcRefrigerantCode: existing.AcRefrigerantCode);
    }
}
