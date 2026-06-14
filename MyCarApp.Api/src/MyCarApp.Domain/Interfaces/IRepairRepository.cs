using MyCarApp.Domain.Entities;

namespace MyCarApp.Domain.Interfaces;

public interface IRepairRepository
{
    Task<IEnumerable<Repair>> GetByVehicleIdAsync(Guid vehicleId, CancellationToken ct);
    Task<Repair?> GetByIdAsync(Guid id, CancellationToken ct);
    Task<DateTime?> GetMostRecentDateByVehicleIdAsync(Guid vehicleId, CancellationToken ct);
}
