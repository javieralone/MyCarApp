using MediatR;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Queries.Workshops.Vehicles;

public class ListMyWorkshopVehiclesQueryHandler : IRequestHandler<ListMyWorkshopVehiclesQuery, IEnumerable<WorkshopVehicleResponse>?>
{
    private readonly IWorkshopRepository _workshopRepository;
    private readonly IWorkshopVehicleEntryRepository _entryRepository;
    private readonly IRepairRepository _repairRepository;

    public ListMyWorkshopVehiclesQueryHandler(
        IWorkshopRepository workshopRepository,
        IWorkshopVehicleEntryRepository entryRepository,
        IRepairRepository repairRepository)
    {
        _workshopRepository = workshopRepository;
        _entryRepository = entryRepository;
        _repairRepository = repairRepository;
    }

    public async Task<IEnumerable<WorkshopVehicleResponse>?> Handle(
        ListMyWorkshopVehiclesQuery request, CancellationToken cancellationToken)
    {
        var workshop = await _workshopRepository.GetByOwnerUserIdAsync(request.UserId, cancellationToken);
        if (workshop is null)
            return null;

        var entries = await _entryRepository.GetByWorkshopIdAsync(workshop.Id, cancellationToken);
        var repairSummaries = await _repairRepository.GetWorkshopRepairSummariesAsync(
            workshop.Id,
            entries.Select(entry => entry.VehicleId),
            cancellationToken);
        var result = new List<WorkshopVehicleResponse>();
        foreach (var entry in entries)
        {
            if (entry.Vehicle is null)
                continue;

            repairSummaries.TryGetValue(entry.VehicleId, out var repairSummary);
            result.Add(new WorkshopVehicleResponse(
                entry.Vehicle.Id,
                entry.Vehicle.Brand,
                entry.Vehicle.Model,
                entry.Vehicle.Year,
                entry.Vehicle.LicensePlate,
                entry.Vehicle.Photo,
                entry.Status,
                entry.EnteredAt,
                repairSummary.Count,
                repairSummary.TotalCost));
        }

        return result;
    }
}
