using System;
using System.Collections.Generic;
using MyCarApp.Domain.Services;
using Xunit;

namespace MyCarApp.Tests.Unit;

public class WorkshopScheduleRulesShould
{
    [Fact]
    public void ProvideFixedHourlyAppointmentStartTimes()
    {
        Assert.Equal(
            ["07:00", "08:00", "09:00", "10:00", "11:00", "12:00",
             "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"],
            WorkshopScheduleRules.AppointmentSlotOptions);
    }

    [Fact]
    public void AllowOnlySelectedHourSlotsThatFitBeforeClosing()
    {
        Assert.True(WorkshopScheduleRules.IsValidAppointmentSlot(
            true, "18:00", TimeSpan.FromHours(9), TimeSpan.FromHours(19)));
        Assert.False(WorkshopScheduleRules.IsValidAppointmentSlot(
            true, "18:00", TimeSpan.FromHours(9), TimeSpan.FromHours(18)));
        Assert.False(WorkshopScheduleRules.IsValidAppointmentSlot(
            false, "10:00", TimeSpan.FromHours(9), TimeSpan.FromHours(18)));
        Assert.False(WorkshopScheduleRules.IsValidAppointmentSlot(
            true, "09:30", TimeSpan.FromHours(9), TimeSpan.FromHours(18)));
    }

    [Fact]
    public void PersistSelectedTimesWithoutGeneratingDefaultSlots()
    {
        Assert.Null(WorkshopScheduleRules.SerializeSlots([]));
        Assert.Equal(
            ["09:00", "11:00", "14:00"],
            WorkshopScheduleRules.ParseSlots("14:00,09:00,11:00,invalid"));
    }

    [Fact]
    public void EvaluateOpeningHoursInTheWorkshopTimeZone()
    {
        DateTime utcMondayAfternoon = new(2024, 1, 1, 15, 0, 0, DateTimeKind.Utc);

        Assert.True(WorkshopScheduleRules.IsOpenNow(
            null, TimeSpan.FromHours(9), TimeSpan.FromHours(17), "UTC", utcMondayAfternoon));
        Assert.False(WorkshopScheduleRules.IsOpenNow(
            null, TimeSpan.FromHours(9), TimeSpan.FromHours(15), "UTC", utcMondayAfternoon));
        Assert.False(WorkshopScheduleRules.IsOpenNow(
            "Tuesday,Wednesday", TimeSpan.FromHours(9), TimeSpan.FromHours(17), "UTC", utcMondayAfternoon));
    }

    [Fact]
    public void RejectSlotsThatHaveAlreadyStartedToday()
    {
        DateOnly today = new(2024, 1, 1);
        DateTime localNow = new(2024, 1, 1, 10, 0, 1, DateTimeKind.Unspecified);

        Assert.False(WorkshopScheduleRules.IsSlotInFuture(today, "10:00", localNow));
        Assert.True(WorkshopScheduleRules.IsSlotInFuture(today, "11:00", localNow));
        Assert.True(WorkshopScheduleRules.IsSlotInFuture(today.AddDays(1), "09:00", localNow));
    }
}
