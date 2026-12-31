using MyCarApp.Domain.Entities;

namespace MyCarApp.Domain.Interfaces;

public interface IVehicleRepository
{
    Task<Vehicle?> GetByIdAsync(Guid id, Guid userId, CancellationToken ct);
    Task<Vehicle?> GetByLicensePlateAsync(string licensePlate, CancellationToken ct);
    Task<IEnumerable<Vehicle>> GetAllByUserIdAsync(Guid userId, CancellationToken ct);
    Task<bool> ExistsByLicensePlateForUserAsync(string licensePlate, Guid userId, CancellationToken ct);
    Task<bool> ExistsByLicensePlateForOtherVehicleAsync(string licensePlate, Guid userId, Guid excludeVehicleId, CancellationToken ct);
    Task AddAsync(Vehicle vehicle, CancellationToken ct);
    Task UpdateAsync(Vehicle vehicle, CancellationToken ct);
}
