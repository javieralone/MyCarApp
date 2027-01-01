using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using VehicleDetailsEntity = MyCarApp.Domain.Entities.VehicleDetails;

namespace MyCarApp.Commands.Workshops.Vehicles.UpdateDetails;

public class UpdateWorkshopVehicleDetailsCommandHandler
    : IRequestHandler<UpdateWorkshopVehicleDetailsCommand, bool>
{
    private readonly IWorkshopRepository _workshopRepository;
    private readonly IWorkshopVehicleEntryRepository _entryRepository;
    private readonly IVehicleDetailsRepository _vehicleDetailsRepository;

    public UpdateWorkshopVehicleDetailsCommandHandler(
        IWorkshopRepository workshopRepository,
        IWorkshopVehicleEntryRepository entryRepository,
        IVehicleDetailsRepository vehicleDetailsRepository)
    {
        _workshopRepository = workshopRepository;
        _entryRepository = entryRepository;
        _vehicleDetailsRepository = vehicleDetailsRepository;
    }

    public async Task<bool> Handle(
        UpdateWorkshopVehicleDetailsCommand request,
        CancellationToken cancellationToken)
    {
        var workshop = await _workshopRepository.GetByOwnerUserIdAsync(
            request.UserId, cancellationToken);
        if (workshop is null)
            return false;

        var entry = await _entryRepository.GetByWorkshopAndVehicleIdAsync(
            workshop.Id, request.VehicleId, cancellationToken);
        if (entry?.Vehicle is null)
            return false;

        entry.Vehicle.Year = request.Year;
        entry.Vehicle.Mileage = request.Mileage;
        entry.Vehicle.LastModificationTime = DateTime.UtcNow;

        VehicleDetailsEntity? details = await _vehicleDetailsRepository.GetByVehicleIdAsync(
            request.VehicleId, cancellationToken);
        if (details is null)
            details = VehicleDetailsEntity.Create(request.VehicleId);

        details.Update(
            request.ChasisNumber,
            request.EngineNumber,
            request.OilType,
            request.OilSAE,
            request.AirPressure,
            request.FuelType,
            request.TransmissionType,
            request.AcRefrigerantCode);
        await _vehicleDetailsRepository.UpsertAsync(details, cancellationToken);
        return true;
    }
}
