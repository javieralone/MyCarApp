using MyCarApp.Domain.Entities;

namespace MyCarApp.Domain.Interfaces;

public interface IRepairAppointmentRepository
{
    Task<bool> IsSlotAvailableAsync(Guid workshopId, DateOnly appointmentDate, string timeSlot, CancellationToken ct);
    Task AddAsync(RepairAppointment appointment, CancellationToken ct);
    Task<RepairAppointment?> GetByIdForUserAsync(
        Guid appointmentId, Guid vehicleId, Guid userId, CancellationToken ct);
    Task<RepairAppointment?> GetByIdForWorkshopOwnerAsync(
        Guid appointmentId, Guid workshopOwnerUserId, CancellationToken ct);
    Task SaveCheckInAsync(
        RepairAppointment appointment, WorkshopVehicleEntry? newEntry, CancellationToken ct);
    Task UpdateAsync(RepairAppointment appointment, CancellationToken ct);
}
