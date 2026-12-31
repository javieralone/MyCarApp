using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Workshops.Vehicles;

public class IntakeWorkshopVehicleCommandHandler
    : IRequestHandler<IntakeWorkshopVehicleCommand, IntakeWorkshopVehicleResult?>
{
    private readonly IWorkshopRepository _workshopRepository;
    private readonly IVehicleRepository _vehicleRepository;
    private readonly IWorkshopVehicleEntryRepository _entryRepository;
    private readonly IRepairRepository _repairRepository;

    public IntakeWorkshopVehicleCommandHandler(
        IWorkshopRepository workshopRepository,
        IVehicleRepository vehicleRepository,
        IWorkshopVehicleEntryRepository entryRepository,
        IRepairRepository repairRepository)
    {
        _workshopRepository = workshopRepository;
        _vehicleRepository = vehicleRepository;
        _entryRepository = entryRepository;
        _repairRepository = repairRepository;
    }

    public async Task<IntakeWorkshopVehicleResult?> Handle(
        IntakeWorkshopVehicleCommand request, CancellationToken cancellationToken)
    {
        var workshop = await _workshopRepository.GetByOwnerUserIdAsync(request.UserId, cancellationToken);
        if (workshop is null)
            return null;

        var licensePlate = request.LicensePlate.Trim().ToUpperInvariant();
        var vehicle = await _vehicleRepository.GetByLicensePlateAsync(licensePlate, cancellationToken);
        if (vehicle is null)
            return null;

        var entry = await _entryRepository.GetByWorkshopAndVehicleIdAsync(
            workshop.Id, vehicle.Id, cancellationToken);
        bool created = entry is null;
        if (entry is null)
        {
            entry = WorkshopVehicleEntry.Create(workshop.Id, vehicle.Id);
            entry.Vehicle = vehicle;
            await _entryRepository.AddAsync(entry, cancellationToken);
        }

        var repairs = await _repairRepository.GetByVehicleAndWorkshopIdAsync(vehicle.Id, workshop.Id, cancellationToken);
        return new IntakeWorkshopVehicleResult(
            new WorkshopVehicleIntakeResponse(
                vehicle.Id,
                vehicle.Brand,
                vehicle.Model,
                vehicle.Year,
                vehicle.LicensePlate,
                vehicle.Photo,
                entry.Status,
                entry.EnteredAt,
                repairs.Count(),
                repairs.Sum(repair => repair.Cost)),
            created);
    }
}
