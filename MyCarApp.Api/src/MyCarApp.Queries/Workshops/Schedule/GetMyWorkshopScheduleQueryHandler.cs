using System.Globalization;
using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Domain.Services;

namespace MyCarApp.Queries.Workshops.Schedule;

public class GetMyWorkshopScheduleQueryHandler
    : IRequestHandler<GetMyWorkshopScheduleQuery, WorkshopScheduleResponse?>
{
    private readonly IWorkshopRepository _workshopRepository;
    private readonly IWorkshopWeeklyScheduleRepository _scheduleRepository;

    public GetMyWorkshopScheduleQueryHandler(
        IWorkshopRepository workshopRepository,
        IWorkshopWeeklyScheduleRepository scheduleRepository)
    {
        _workshopRepository = workshopRepository;
        _scheduleRepository = scheduleRepository;
    }

    public async Task<WorkshopScheduleResponse?> Handle(
        GetMyWorkshopScheduleQuery request, CancellationToken cancellationToken)
    {
        Workshop? workshop = await _workshopRepository.GetByOwnerUserIdAsync(
            request.UserId, cancellationToken);
        if (workshop is null)
            return null;

        IReadOnlyList<WorkshopWeeklySchedule> savedSchedules =
            await _scheduleRepository.GetByWorkshopIdAsync(workshop.Id, cancellationToken);
        Dictionary<DayOfWeek, WorkshopWeeklySchedule> schedulesByDay =
            savedSchedules.ToDictionary(schedule => schedule.DayOfWeek);

        WorkshopScheduleDayResponse[] days = Enum.GetValues<DayOfWeek>()
            .OrderBy(day => day)
            .Select(day =>
            {
                schedulesByDay.TryGetValue(day, out WorkshopWeeklySchedule? schedule);
                return new WorkshopScheduleDayResponse(
                    day,
                    schedule?.IsOpen ?? false,
                    schedule?.OpeningTime?.ToString(@"hh\:mm", CultureInfo.InvariantCulture) ?? "09:00",
                    schedule?.ClosingTime?.ToString(@"hh\:mm", CultureInfo.InvariantCulture) ?? "18:00",
                    WorkshopScheduleRules.ParseSlots(schedule?.AppointmentSlots));
            })
            .ToArray();

        return new WorkshopScheduleResponse(
            days,
            workshop.TimeZoneId,
            WorkshopScheduleRules.SlotDurationMinutes,
            WorkshopScheduleRules.AppointmentSlotOptions);
    }
}
