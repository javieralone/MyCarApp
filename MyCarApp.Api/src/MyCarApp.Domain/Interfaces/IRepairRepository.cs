using MyCarApp.Domain.Entities;

namespace MyCarApp.Domain.Interfaces;

public interface IRepairRepository
{
    Task<IEnumerable<Repair>> GetByVehicleIdAsync(Guid vehicleId, CancellationToken ct);
    Task<IEnumerable<Repair>> GetByVehicleAndWorkshopIdAsync(Guid vehicleId, Guid workshopId, CancellationToken ct);
    Task<Repair?> GetDraftByIdAsync(Guid repairId, Guid vehicleId, Guid workshopId, CancellationToken ct);
    Task<IReadOnlyDictionary<Guid, (int Count, double TotalCost)>> GetWorkshopRepairSummariesAsync(
        Guid workshopId, IEnumerable<Guid> vehicleIds, CancellationToken ct);
    Task<Repair?> GetByIdAsync(Guid id, CancellationToken ct);
    Task<DateTime?> GetMostRecentDateByVehicleIdAsync(Guid vehicleId, CancellationToken ct);
    Task AddAsync(Repair repair, CancellationToken ct);
    Task UpdateAsync(Repair repair, CancellationToken ct);
}
