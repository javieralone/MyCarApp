using MediatR;

namespace MyCarApp.Commands.Workshops.Schedule;

public record SaveWorkshopScheduleCommand(
    Guid UserId,
    IReadOnlyList<SaveWorkshopScheduleDay> Days,
    string TimeZoneId) : IRequest<SaveWorkshopScheduleResponse>;

public record SaveWorkshopScheduleDay(
    DayOfWeek DayOfWeek,
    bool IsOpen,
    string? OpeningTime,
    string? ClosingTime,
    IReadOnlyList<string> AppointmentSlots);

public record SaveWorkshopScheduleResponse(
    IReadOnlyList<WorkshopScheduleDayResponse> Days,
    string TimeZoneId,
    int SlotDurationMinutes,
    IReadOnlyList<string> AppointmentSlotOptions);

public record WorkshopScheduleDayResponse(
    DayOfWeek DayOfWeek,
    bool IsOpen,
    string? OpeningTime,
    string? ClosingTime,
    IReadOnlyList<string> AppointmentSlots);
