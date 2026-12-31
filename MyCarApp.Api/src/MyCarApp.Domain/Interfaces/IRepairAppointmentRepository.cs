using MyCarApp.Domain.Entities;

namespace MyCarApp.Domain.Interfaces;

public interface IRepairAppointmentRepository
{
    Task<bool> IsSlotAvailableAsync(Guid workshopId, DateOnly appointmentDate, string timeSlot, CancellationToken ct);
    Task AddAsync(RepairAppointment appointment, CancellationToken ct);
}
