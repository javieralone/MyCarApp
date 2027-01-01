using Microsoft.EntityFrameworkCore;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Infrastructure.Data.Persistence;

namespace MyCarApp.Infrastructure.Data.Repositories;

public class WorkshopWeeklyScheduleRepository : IWorkshopWeeklyScheduleRepository
{
    private readonly MyCarAppDbContext _dbContext;

    public WorkshopWeeklyScheduleRepository(MyCarAppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<WorkshopWeeklySchedule>> GetByWorkshopIdAsync(
        Guid workshopId, CancellationToken ct)
    {
        return await _dbContext.WorkshopWeeklySchedules
            .Where(schedule => schedule.WorkshopId == workshopId && !schedule.IsDeleted)
            .OrderBy(schedule => schedule.DayOfWeek)
            .ToListAsync(ct);
    }

    public async Task SaveAsync(
        Guid workshopId, IReadOnlyList<WorkshopWeeklySchedule> schedules, CancellationToken ct)
    {
        Dictionary<DayOfWeek, WorkshopWeeklySchedule> existingSchedules =
            await _dbContext.WorkshopWeeklySchedules
                .Where(schedule => schedule.WorkshopId == workshopId)
                .ToDictionaryAsync(schedule => schedule.DayOfWeek, ct);

        foreach (WorkshopWeeklySchedule schedule in schedules)
        {
            if (existingSchedules.TryGetValue(schedule.DayOfWeek, out WorkshopWeeklySchedule? existing))
            {
                existing.IsOpen = schedule.IsOpen;
                existing.OpeningTime = schedule.OpeningTime;
                existing.ClosingTime = schedule.ClosingTime;
                existing.AppointmentSlots = schedule.AppointmentSlots;
                existing.IsDeleted = false;
                existing.LastModificationTime = DateTime.UtcNow;
            }
            else
            {
                _dbContext.WorkshopWeeklySchedules.Add(schedule);
            }
        }

        await _dbContext.SaveChangesAsync(ct);
    }
}
