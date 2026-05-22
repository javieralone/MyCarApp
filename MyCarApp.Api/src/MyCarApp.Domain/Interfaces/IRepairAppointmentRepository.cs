using MyCarApp.Domain.Entities;

namespace MyCarApp.Domain.Interfaces;

public interface IRepairAppointmentRepository
{
    Task AddAsync(RepairAppointment appointment, CancellationToken ct);
}
