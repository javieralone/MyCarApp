using MyCarApp.Domain.Entities;

namespace MyCarApp.Domain.Interfaces;

public interface IWorkshopWeeklyScheduleRepository
{
    Task<IReadOnlyList<WorkshopWeeklySchedule>> GetByWorkshopIdAsync(Guid workshopId, CancellationToken ct);
    Task SaveAsync(Guid workshopId, IReadOnlyList<WorkshopWeeklySchedule> schedules, CancellationToken ct);
}
