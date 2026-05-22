using MyCarApp.Domain.Entities;

namespace MyCarApp.Domain.Interfaces;

public interface ITransferRepository
{
    Task AddAsync(Transfer transfer, CancellationToken ct);
    Task<Transfer?> GetByIdAsync(Guid id, CancellationToken ct);
    Task<Transfer?> GetPendingByVehicleIdAsync(Guid vehicleId, CancellationToken ct);
    Task<IEnumerable<Transfer>> GetPendingByVehicleIdsAsync(IEnumerable<Guid> vehicleIds, CancellationToken ct);
    Task UpdateAsync(Transfer transfer, CancellationToken ct);
}
