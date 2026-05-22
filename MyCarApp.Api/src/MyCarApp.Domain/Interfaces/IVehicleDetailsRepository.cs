using MyCarApp.Domain.Entities;

namespace MyCarApp.Domain.Interfaces;

public interface IVehicleDetailsRepository
{
    Task<VehicleDetails?> GetByVehicleIdAsync(Guid vehicleId, CancellationToken ct);
    Task UpsertAsync(VehicleDetails details, CancellationToken ct);
}
