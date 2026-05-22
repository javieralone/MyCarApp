using MyCarApp.Domain.Entities;

namespace MyCarApp.Domain.Interfaces;

public interface IVehicleRemindersRepository
{
    Task<VehicleReminder?> GetByVehicleIdAsync(Guid vehicleId, CancellationToken ct);
    Task UpsertAsync(VehicleReminder reminder, CancellationToken ct);
}
