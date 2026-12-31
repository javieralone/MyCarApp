using MyCarApp.Domain.Entities;

namespace MyCarApp.Domain.Interfaces;

public interface IWorkshopVehicleEntryRepository
{
    Task<IEnumerable<WorkshopVehicleEntry>> GetByWorkshopIdAsync(Guid workshopId, CancellationToken ct);
    Task<WorkshopVehicleEntry?> GetByWorkshopAndVehicleIdAsync(Guid workshopId, Guid vehicleId, CancellationToken ct);
    Task AddAsync(WorkshopVehicleEntry entry, CancellationToken ct);
}
