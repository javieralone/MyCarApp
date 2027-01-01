using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Services;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Infrastructure.Data.Persistence;
using Microsoft.EntityFrameworkCore;

namespace MyCarApp.Infrastructure.Data.Repositories;

public class RepairAppointmentRepository : IRepairAppointmentRepository
{
    private readonly MyCarAppDbContext _dbContext;

    public RepairAppointmentRepository(MyCarAppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<bool> IsSlotAvailableAsync(
        Guid workshopId, DateOnly appointmentDate, string timeSlot, CancellationToken ct)
    {
        var workshop = await _dbContext.Workshops
            .AsNoTracking()
            .Where(workshop => workshop.Id == workshopId && !workshop.IsDeleted)
            .Select(workshop => new
            {
                workshop.TimeZoneId
            })
            .FirstOrDefaultAsync(ct);

        if (workshop is null)
            return false;

        List<WorkshopWeeklySchedule> weeklySchedules = await _dbContext.WorkshopWeeklySchedules
            .AsNoTracking()
            .Where(schedule => schedule.WorkshopId == workshopId && !schedule.IsDeleted)
            .ToListAsync(ct);

        bool slotExists;
        if (weeklySchedules.Count > 0)
        {
            WorkshopWeeklySchedule? schedule = weeklySchedules
                .SingleOrDefault(value => value.DayOfWeek == appointmentDate.DayOfWeek);
            if (schedule is null || !schedule.IsOpen)
                return false;

            DateTime localNow = WorkshopScheduleRules.GetLocalDateTime(DateTime.UtcNow, workshop.TimeZoneId);
            DateOnly localToday = DateOnly.FromDateTime(localNow);
            if (appointmentDate < localToday || appointmentDate >= localToday.AddDays(28))
                return false;

            slotExists = WorkshopScheduleRules.ParseSlots(schedule.AppointmentSlots)
                .Contains(timeSlot, StringComparer.Ordinal)
                && WorkshopScheduleRules.IsValidAppointmentSlot(
                    schedule.IsOpen, timeSlot, schedule.OpeningTime, schedule.ClosingTime)
                && WorkshopScheduleRules.IsSlotInFuture(appointmentDate, timeSlot, localNow);
        }
        else
        {
            slotExists = await _dbContext.WorkshopAvailableSlots.AnyAsync(
                slot => slot.WorkshopId == workshopId
                    && slot.Date == appointmentDate
                    && slot.TimeSlot == timeSlot
                    && !slot.IsDeleted,
                ct);
        }

        if (!slotExists)
            return false;

        return !await _dbContext.RepairAppointments.AnyAsync(
            appointment => appointment.WorkshopId == workshopId
                && appointment.AppointmentDate == appointmentDate
                && appointment.TimeSlot == timeSlot
                && !appointment.IsDeleted
                && appointment.Status != MyCarApp.Domain.Enumerations.AppointmentStatus.Cancelled
                && appointment.Status != MyCarApp.Domain.Enumerations.AppointmentStatus.Rejected,
            ct);
    }

    public async Task AddAsync(RepairAppointment appointment, CancellationToken ct)
    {
        _dbContext.RepairAppointments.Add(appointment);
        await _dbContext.SaveChangesAsync(ct);
    }

    public Task<RepairAppointment?> GetByIdForUserAsync(
        Guid appointmentId, Guid vehicleId, Guid userId, CancellationToken ct) =>
        _dbContext.RepairAppointments.SingleOrDefaultAsync(
            appointment => appointment.Id == appointmentId
                && appointment.VehicleId == vehicleId
                && appointment.UserId == userId
                && !appointment.IsDeleted,
            ct);

    public Task<RepairAppointment?> GetByIdForWorkshopOwnerAsync(
        Guid appointmentId, Guid workshopOwnerUserId, CancellationToken ct) =>
        _dbContext.RepairAppointments.SingleOrDefaultAsync(
            appointment => appointment.Id == appointmentId
                && !appointment.IsDeleted
                && _dbContext.Workshops.Any(workshop =>
                    workshop.Id == appointment.WorkshopId
                    && workshop.OwnerUserId == workshopOwnerUserId
                    && !workshop.IsDeleted),
            ct);

    public async Task SaveCheckInAsync(
        RepairAppointment appointment, WorkshopVehicleEntry? newEntry, CancellationToken ct)
    {
        if (newEntry is not null)
            _dbContext.WorkshopVehicleEntries.Add(newEntry);

        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task UpdateAsync(RepairAppointment appointment, CancellationToken ct)
    {
        _dbContext.RepairAppointments.Update(appointment);
        await _dbContext.SaveChangesAsync(ct);
    }
}
