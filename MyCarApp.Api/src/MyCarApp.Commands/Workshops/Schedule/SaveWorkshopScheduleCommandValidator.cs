using System.Globalization;
using FluentValidation;
using MyCarApp.Domain.Services;

namespace MyCarApp.Commands.Workshops.Schedule;

public class SaveWorkshopScheduleCommandValidator : AbstractValidator<SaveWorkshopScheduleCommand>
{
    private const string TimePattern = @"^(?:[01]\d|2[0-3]):[0-5]\d$";

    public SaveWorkshopScheduleCommandValidator()
    {
        RuleFor(command => command.Days)
            .NotNull()
            .Must(ContainEveryDayExactlyOnce)
            .WithMessage("The schedule must include each day of the week exactly once.");
        RuleForEach(command => command.Days).Must(BeAValidDaySchedule);
        RuleFor(command => command.TimeZoneId)
            .NotEmpty()
            .MaximumLength(100)
            .Must(BeAValidTimeZone)
            .WithMessage("A valid time zone ID is required.");
    }

    private static bool ContainEveryDayExactlyOnce(IReadOnlyList<SaveWorkshopScheduleDay>? days) =>
        days is { Count: 7 }
        && days.All(day => day is not null)
        && days.Select(day => day.DayOfWeek).Distinct().Count() == 7
        && days.All(day => Enum.IsDefined(typeof(DayOfWeek), day.DayOfWeek));

    private static bool BeAValidDaySchedule(SaveWorkshopScheduleDay? day)
    {
        if (day is null
            || !TimeSpan.TryParseExact(day.OpeningTime, @"hh\:mm", CultureInfo.InvariantCulture, out TimeSpan opening)
            || !TimeSpan.TryParseExact(day.ClosingTime, @"hh\:mm", CultureInfo.InvariantCulture, out TimeSpan closing)
            || closing <= opening
            || day.AppointmentSlots is null)
        {
            return false;
        }

        return day.AppointmentSlots.Distinct(StringComparer.Ordinal).Count() == day.AppointmentSlots.Count
            && day.AppointmentSlots.All(slot =>
                WorkshopScheduleRules.IsValidAppointmentSlot(true, slot, opening, closing));
    }

    private static bool BeAValidTimeZone(string? timeZoneId)
    {
        if (string.IsNullOrWhiteSpace(timeZoneId))
            return false;

        try
        {
            TimeZoneInfo.FindSystemTimeZoneById(timeZoneId);
            return true;
        }
        catch (TimeZoneNotFoundException)
        {
            return false;
        }
        catch (InvalidTimeZoneException)
        {
            return false;
        }
    }
}
