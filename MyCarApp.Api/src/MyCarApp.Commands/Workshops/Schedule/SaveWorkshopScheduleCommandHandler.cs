using System.Globalization;
using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Domain.Services;

namespace MyCarApp.Commands.Workshops.Schedule;

public class SaveWorkshopScheduleCommandHandler
    : IRequestHandler<SaveWorkshopScheduleCommand, SaveWorkshopScheduleResponse>
{
    private readonly IWorkshopRepository _workshopRepository;
    private readonly IWorkshopWeeklyScheduleRepository _scheduleRepository;

    public SaveWorkshopScheduleCommandHandler(
        IWorkshopRepository workshopRepository,
        IWorkshopWeeklyScheduleRepository scheduleRepository)
    {
        _workshopRepository = workshopRepository;
        _scheduleRepository = scheduleRepository;
    }

    public async Task<SaveWorkshopScheduleResponse> Handle(
        SaveWorkshopScheduleCommand request, CancellationToken cancellationToken)
    {
        Workshop? workshop = await _workshopRepository.GetByOwnerUserIdAsync(
            request.UserId, cancellationToken);
        if (workshop is null)
            throw new KeyNotFoundException($"Workshop for user {request.UserId} not found.");

        workshop.TimeZoneId = request.TimeZoneId;
        workshop.OpeningDays = null;
        workshop.LastModificationTime = DateTime.UtcNow;
        WorkshopWeeklySchedule[] schedules = request.Days.Select(day => new WorkshopWeeklySchedule
        {
            Id = Guid.NewGuid(),
            WorkshopId = workshop.Id,
            DayOfWeek = day.DayOfWeek,
            IsOpen = day.IsOpen,
            OpeningTime = ParseTime(day.OpeningTime),
            ClosingTime = ParseTime(day.ClosingTime),
            AppointmentSlots = WorkshopScheduleRules.SerializeSlots(day.AppointmentSlots),
            CreationTime = DateTime.UtcNow,
            IsDeleted = false
        }).ToArray();
        await _scheduleRepository.SaveAsync(workshop.Id, schedules, cancellationToken);

        return new SaveWorkshopScheduleResponse(
            request.Days
                .OrderBy(day => day.DayOfWeek)
                .Select(day => new WorkshopScheduleDayResponse(
                    day.DayOfWeek,
                    day.IsOpen,
                    day.OpeningTime,
                    day.ClosingTime,
                    WorkshopScheduleRules.ParseSlots(
                        WorkshopScheduleRules.SerializeSlots(day.AppointmentSlots))))
                .ToArray(),
            request.TimeZoneId,
            WorkshopScheduleRules.SlotDurationMinutes,
            WorkshopScheduleRules.AppointmentSlotOptions);
    }

    private static TimeSpan? ParseTime(string? value) =>
        value is null ? null : TimeSpan.ParseExact(value, @"hh\:mm", CultureInfo.InvariantCulture);
}
