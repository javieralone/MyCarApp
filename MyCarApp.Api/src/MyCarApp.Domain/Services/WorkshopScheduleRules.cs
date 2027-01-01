using System.Globalization;

namespace MyCarApp.Domain.Services;

public static class WorkshopScheduleRules
{
    public const int SlotDurationMinutes = 60;
    private static readonly TimeSpan SlotDuration = TimeSpan.FromMinutes(SlotDurationMinutes);

    public static IReadOnlyList<string> AppointmentSlotOptions { get; } =
        Enumerable.Range(7, 12)
            .Select(hour => TimeSpan.FromHours(hour).ToString(@"hh\:mm", CultureInfo.InvariantCulture))
            .ToArray();

    public static IReadOnlyList<string> ParseSlots(string? appointmentSlots)
    {
        if (string.IsNullOrWhiteSpace(appointmentSlots))
            return [];

        return appointmentSlots
            .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Where(slot => AppointmentSlotOptions.Contains(slot, StringComparer.Ordinal))
            .Distinct(StringComparer.Ordinal)
            .OrderBy(slot => slot, StringComparer.Ordinal)
            .ToArray();
    }

    public static string? SerializeSlots(IEnumerable<string> appointmentSlots)
    {
        string[] slots = appointmentSlots
            .Distinct(StringComparer.Ordinal)
            .OrderBy(slot => slot, StringComparer.Ordinal)
            .ToArray();
        return slots.Length == 0 ? null : string.Join(',', slots);
    }

    public static bool IsValidAppointmentSlot(
        bool isOpen,
        string timeSlot,
        TimeSpan? openingTime,
        TimeSpan? closingTime)
    {
        if (!isOpen
            || !AppointmentSlotOptions.Contains(timeSlot, StringComparer.Ordinal)
            || openingTime is null
            || closingTime is null
            || !TimeSpan.TryParseExact(timeSlot, @"hh\:mm", CultureInfo.InvariantCulture, out TimeSpan slot))
        {
            return false;
        }

        return slot >= openingTime.Value && slot + SlotDuration <= closingTime.Value;
    }

    public static bool IsSlotInFuture(DateOnly date, string timeSlot, DateTime localNow)
    {
        if (!TimeSpan.TryParseExact(timeSlot, @"hh\:mm", CultureInfo.InvariantCulture, out TimeSpan slotTime))
            return false;

        DateOnly localToday = DateOnly.FromDateTime(localNow);
        return date > localToday || date == localToday && slotTime >= localNow.TimeOfDay;
    }

    public static DateOnly GetLocalDate(DateTime utcNow, string? timeZoneId) =>
        DateOnly.FromDateTime(GetLocalDateTime(utcNow, timeZoneId));

    public static DateTime GetLocalDateTime(DateTime utcNow, string? timeZoneId)
    {
        if (string.IsNullOrWhiteSpace(timeZoneId))
            return utcNow;

        TimeZoneInfo timeZone = TimeZoneInfo.FindSystemTimeZoneById(timeZoneId);
        return TimeZoneInfo.ConvertTimeFromUtc(utcNow, timeZone);
    }

    public static bool IsOpenNow(
        string? openingDays,
        TimeSpan? openingTime,
        TimeSpan? closingTime,
        string? timeZoneId,
        DateTime utcNow)
    {
        DateTime localNow = GetLocalDateTime(utcNow, timeZoneId);
        if (openingDays is not null
            && !openingDays.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                .Where(day => Enum.TryParse(day, true, out DayOfWeek _))
                .Select(day => Enum.Parse<DayOfWeek>(day, true))
                .Contains(localNow.DayOfWeek))
        {
            return false;
        }

        if (openingTime is null || closingTime is null)
            return true;

        return localNow.TimeOfDay >= openingTime && localNow.TimeOfDay < closingTime;
    }

    public static bool IsOpenAtLocalTime(
        bool isOpen,
        TimeSpan? openingTime,
        TimeSpan? closingTime,
        DateTime localNow) =>
        isOpen
        && openingTime is not null
        && closingTime is not null
        && localNow.TimeOfDay >= openingTime
        && localNow.TimeOfDay < closingTime;
}
