using MediatR;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Queries.Workshops.Vehicles;

public class ListWorkshopVehicleRepairsQueryHandler
    : IRequestHandler<ListWorkshopVehicleRepairsQuery, IEnumerable<WorkshopRepairResponse>?>
{
    private readonly IWorkshopRepository _workshopRepository;
    private readonly IWorkshopVehicleEntryRepository _entryRepository;
    private readonly IRepairRepository _repairRepository;

    public ListWorkshopVehicleRepairsQueryHandler(
        IWorkshopRepository workshopRepository,
        IWorkshopVehicleEntryRepository entryRepository,
        IRepairRepository repairRepository)
    {
        _workshopRepository = workshopRepository;
        _entryRepository = entryRepository;
        _repairRepository = repairRepository;
    }

    public async Task<IEnumerable<WorkshopRepairResponse>?> Handle(
        ListWorkshopVehicleRepairsQuery request, CancellationToken cancellationToken)
    {
        var workshop = await _workshopRepository.GetByOwnerUserIdAsync(request.UserId, cancellationToken);
        if (workshop is null)
            return null;

        var entry = await _entryRepository.GetByWorkshopAndVehicleIdAsync(
            workshop.Id, request.VehicleId, cancellationToken);
        if (entry is null)
            return null;

        var repairs = await _repairRepository.GetByVehicleAndWorkshopIdAsync(
            request.VehicleId, workshop.Id, cancellationToken);
        return repairs.Select(repair => new WorkshopRepairResponse(
            repair.Id,
            repair.Title,
            repair.RepairDate,
            repair.Description,
            repair.Mileage.GetValueOrDefault(),
            repair.Cost,
            repair.Notes,
            repair.InvoiceImageUrl));
    }
}
