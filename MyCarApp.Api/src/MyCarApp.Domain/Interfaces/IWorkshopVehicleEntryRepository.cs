using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Domain.Interfaces;

public interface IWorkshopVehicleEntryRepository
{
    Task<IEnumerable<WorkshopVehicleEntry>> GetByWorkshopIdAsync(Guid workshopId, CancellationToken ct);
    Task<WorkshopVehicleEntry?> GetByWorkshopAndVehicleIdAsync(Guid workshopId, Guid vehicleId, CancellationToken ct);
    Task AddAsync(WorkshopVehicleEntry entry, CancellationToken ct);
    Task<WorkshopVehicleEntryUpdateResult> TransitionStatusAsync(
        Guid workshopId, Guid vehicleId, VehicleStatus nextStatus, CancellationToken ct);
    Task<WorkshopVehicleEntryUpdateResult> CloseWithoutServiceAsync(
        Guid workshopId, Guid vehicleId, CancellationToken ct);
}
