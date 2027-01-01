using MediatR;

namespace MyCarApp.Queries.Workshops.Schedule;

public record GetMyWorkshopScheduleQuery(Guid UserId) : IRequest<WorkshopScheduleResponse?>;

public record WorkshopScheduleResponse(
    IReadOnlyList<WorkshopScheduleDayResponse> Days,
    string? TimeZoneId,
    int SlotDurationMinutes,
    IReadOnlyList<string> AppointmentSlotOptions);

public record WorkshopScheduleDayResponse(
    DayOfWeek DayOfWeek,
    bool IsOpen,
    string? OpeningTime,
    string? ClosingTime,
    IReadOnlyList<string> AppointmentSlots);
