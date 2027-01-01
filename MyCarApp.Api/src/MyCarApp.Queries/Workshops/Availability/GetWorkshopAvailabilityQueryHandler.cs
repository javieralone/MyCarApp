using MediatR;
using MyCarApp.Domain.Services;
using MyCarApp.Infrastructure.Data.DapperConfiguration;

namespace MyCarApp.Queries.Workshops.Availability;

public class GetWorkshopAvailabilityQueryHandler
    : IRequestHandler<GetWorkshopAvailabilityQuery, IEnumerable<WorkshopDayAvailability>>
{
    private readonly IApplicationDapperConnection _db;

    public GetWorkshopAvailabilityQueryHandler(IApplicationDapperConnection db) => _db = db;

    public async Task<IEnumerable<WorkshopDayAvailability>> Handle(
        GetWorkshopAvailabilityQuery request, CancellationToken cancellationToken)
    {
        const string workshopSql = @"
            SELECT TimeZoneId
            FROM Workshops
            WHERE Id = @WorkshopId AND IsDeleted = 0";

        WorkshopRow? workshop = await _db.QueryFirstOrDefaultAsync<WorkshopRow>(
            workshopSql,
            new { request.WorkshopId },
            cancellationToken);
        DateTime utcNow = DateTime.UtcNow;

        const string scheduleSql = @"
            SELECT DayOfWeek, IsOpen, OpeningTime, ClosingTime, AppointmentSlots
            FROM WorkshopWeeklySchedules
            WHERE WorkshopId = @WorkshopId AND IsDeleted = 0";
        IEnumerable<ScheduleRow> schedules = await _db.QueryAsync<ScheduleRow>(
            scheduleSql,
            new { request.WorkshopId },
            cancellationToken);
        Dictionary<DayOfWeek, ScheduleRow> schedulesByDay = schedules
            .Where(row => Enum.TryParse(row.DayOfWeek, true, out DayOfWeek day)
                && Enum.IsDefined(typeof(DayOfWeek), day))
            .ToDictionary(row => Enum.Parse<DayOfWeek>(row.DayOfWeek, true));

        if (schedulesByDay.Count == 0)
            return await GetStoredSlotAvailability(
                request.WorkshopId, workshop?.TimeZoneId, utcNow, cancellationToken);

        DateTime localNow = WorkshopScheduleRules.GetLocalDateTime(utcNow, workshop?.TimeZoneId);
        DateOnly localToday = DateOnly.FromDateTime(localNow);
        DateOnly endDate = localToday.AddDays(28);
        const string bookingsSql = @"
            SELECT AppointmentDate, TimeSlot
            FROM RepairAppointments
            WHERE WorkshopId = @WorkshopId
              AND AppointmentDate >= @StartDate
              AND AppointmentDate < @EndDate
              AND IsDeleted = 0
              AND Status NOT IN ('Rejected', 'Cancelled')";

        IEnumerable<BookedSlotRow> bookedRows = await _db.QueryAsync<BookedSlotRow>(
            bookingsSql,
            new { request.WorkshopId, StartDate = localToday, EndDate = endDate },
            cancellationToken);
        HashSet<(DateOnly Date, string TimeSlot)> bookedSlots = bookedRows
            .Select(row => (row.AppointmentDate, row.TimeSlot))
            .ToHashSet();
        List<WorkshopDayAvailability> availability = [];

        for (int dayOffset = 0; dayOffset < 28; dayOffset++)
        {
            DateOnly date = localToday.AddDays(dayOffset);
            string[] availableSlots = [];
            if (schedulesByDay.TryGetValue(date.DayOfWeek, out ScheduleRow? schedule) && schedule.IsOpen)
            {
                availableSlots = WorkshopScheduleRules.ParseSlots(schedule.AppointmentSlots)
                    .Where(timeSlot =>
                        WorkshopScheduleRules.IsValidAppointmentSlot(
                            true, timeSlot, schedule.OpeningTime, schedule.ClosingTime)
                        && WorkshopScheduleRules.IsSlotInFuture(date, timeSlot, localNow)
                        && !bookedSlots.Contains((date, timeSlot)))
                    .ToArray();
            }

            availability.Add(new WorkshopDayAvailability(date.ToString("yyyy-MM-dd"), availableSlots));
        }

        return availability;
    }

    private async Task<IEnumerable<WorkshopDayAvailability>> GetStoredSlotAvailability(
        Guid workshopId,
        string? timeZoneId,
        DateTime utcNow,
        CancellationToken cancellationToken)
    {
        DateTime localNow = WorkshopScheduleRules.GetLocalDateTime(utcNow, timeZoneId);
        DateOnly localToday = DateOnly.FromDateTime(localNow);
        DateOnly endDate = localToday.AddDays(28);
        const string sql = @"
            SELECT s.Date, s.TimeSlot
            FROM WorkshopAvailableSlots s
            WHERE s.WorkshopId = @WorkshopId
              AND s.IsDeleted = 0
              AND s.Date >= @StartDate
              AND s.Date < @EndDate
              AND NOT EXISTS (
                SELECT 1 FROM RepairAppointments a
                WHERE a.WorkshopId = s.WorkshopId
                  AND CAST(a.AppointmentDate AS DATE) = s.Date
                  AND a.TimeSlot = s.TimeSlot
                  AND a.IsDeleted = 0
                  AND a.Status NOT IN ('Rejected', 'Cancelled')
              )
            ORDER BY s.Date, s.TimeSlot";

        IEnumerable<SlotRow> rows = await _db.QueryAsync<SlotRow>(
            sql,
            new { WorkshopId = workshopId, StartDate = localToday, EndDate = endDate },
            cancellationToken);

        Dictionary<DateOnly, string[]> slotsByDate = rows
            .GroupBy(r => r.Date)
            .ToDictionary(
                group => group.Key,
                group => group.Select(row => row.TimeSlot).ToArray());

        return Enumerable.Range(0, 28)
            .Select(dayOffset => localToday.AddDays(dayOffset))
            .Select(date =>
            {
                string[] slots = slotsByDate.TryGetValue(date, out string[]? savedSlots)
                    ? savedSlots.Where(slot => WorkshopScheduleRules.IsSlotInFuture(date, slot, localNow)).ToArray()
                    : [];
                return new WorkshopDayAvailability(date.ToString("yyyy-MM-dd"), slots);
            })
            .ToList();
    }

    private record WorkshopRow(string? TimeZoneId);

    private record ScheduleRow(
        string DayOfWeek,
        bool IsOpen,
        TimeSpan? OpeningTime,
        TimeSpan? ClosingTime,
        string? AppointmentSlots);

    private record BookedSlotRow(DateOnly AppointmentDate, string TimeSlot);

    private record SlotRow(DateOnly Date, string TimeSlot);
}
