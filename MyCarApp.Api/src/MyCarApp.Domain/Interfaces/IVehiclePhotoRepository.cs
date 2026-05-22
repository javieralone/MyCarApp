using MyCarApp.Domain.Entities;

namespace MyCarApp.Domain.Interfaces;

public interface IVehiclePhotoRepository
{
    Task<IEnumerable<VehiclePhoto>> GetByVehicleIdAsync(Guid vehicleId, CancellationToken ct);
    Task<VehiclePhoto?> GetByIdAsync(Guid id, CancellationToken ct);
    Task AddAsync(VehiclePhoto photo, CancellationToken ct);
    Task UpdateAsync(VehiclePhoto photo, CancellationToken ct);
    Task UpdateRangeAsync(IEnumerable<VehiclePhoto> photos, CancellationToken ct);
    Task DeleteAsync(VehiclePhoto photo, CancellationToken ct);
}
