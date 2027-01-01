using MyCarApp.Commands.Workshops.Appointments.Cancel;
using MyCarApp.Commands.Workshops.Appointments.CheckIn;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Interfaces;
using NSubstitute;
using System;
using System.Threading;
using System.Threading.Tasks;
using Xunit;

namespace MyCarApp.Commands.Tests.Workshops;

public class WorkshopAppointmentCommandHandlerShould
{
    [Fact]
    public async Task CancelScheduledAppointmentOwnedByWorkshop()
    {
        Guid ownerId = Guid.NewGuid();
        RepairAppointment appointment = CreateAppointment();
        IRepairAppointmentRepository appointments = Substitute.For<IRepairAppointmentRepository>();
        appointments.GetByIdForWorkshopOwnerAsync(
            appointment.Id, ownerId, Arg.Any<CancellationToken>()).Returns(appointment);

        CancelWorkshopAppointmentCommandHandler handler = new(appointments);
        WorkshopAppointmentActionResult result = await handler.Handle(
            new CancelWorkshopAppointmentCommand(ownerId, appointment.Id),
            CancellationToken.None);

        Assert.Equal(WorkshopAppointmentActionResult.Updated, result);
        Assert.Equal(AppointmentStatus.Cancelled, appointment.Status);
        await appointments.Received(1).UpdateAsync(appointment, Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task RejectCancellationWhenAppointmentDoesNotBelongToWorkshopOwner()
    {
        Guid ownerId = Guid.NewGuid();
        Guid appointmentId = Guid.NewGuid();
        IRepairAppointmentRepository appointments = Substitute.For<IRepairAppointmentRepository>();
        CancelWorkshopAppointmentCommandHandler handler = new(appointments);

        WorkshopAppointmentActionResult result = await handler.Handle(
            new CancelWorkshopAppointmentCommand(ownerId, appointmentId),
            CancellationToken.None);

        Assert.Equal(WorkshopAppointmentActionResult.NotFound, result);
        await appointments.DidNotReceive().UpdateAsync(
            Arg.Any<RepairAppointment>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task CheckInAppointmentAndCreateCheckedInVehicleEntry()
    {
        Guid ownerId = Guid.NewGuid();
        RepairAppointment appointment = CreateAppointment();
        IRepairAppointmentRepository appointments = Substitute.For<IRepairAppointmentRepository>();
        IWorkshopVehicleEntryRepository entries = Substitute.For<IWorkshopVehicleEntryRepository>();
        appointments.GetByIdForWorkshopOwnerAsync(
            appointment.Id, ownerId, Arg.Any<CancellationToken>()).Returns(appointment);
        entries.GetByWorkshopAndVehicleIdAsync(
            appointment.WorkshopId, appointment.VehicleId, Arg.Any<CancellationToken>())
            .Returns((WorkshopVehicleEntry?)null);

        CheckInWorkshopAppointmentCommandHandler handler = new(appointments, entries);
        WorkshopAppointmentActionResult result = await handler.Handle(
            new CheckInWorkshopAppointmentCommand(ownerId, appointment.Id),
            CancellationToken.None);

        Assert.Equal(WorkshopAppointmentActionResult.Updated, result);
        Assert.Equal(AppointmentStatus.CheckedIn, appointment.Status);
        await appointments.Received(1).SaveCheckInAsync(
            appointment,
            Arg.Is<WorkshopVehicleEntry>(entry =>
                entry.WorkshopId == appointment.WorkshopId
                && entry.VehicleId == appointment.VehicleId
                && entry.Status == VehicleStatus.CheckedIn),
            Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task NotCreateAnotherEntryWhenVehicleIsAlreadyAtWorkshop()
    {
        Guid ownerId = Guid.NewGuid();
        RepairAppointment appointment = CreateAppointment();
        WorkshopVehicleEntry existingEntry = WorkshopVehicleEntry.Create(
            appointment.WorkshopId, appointment.VehicleId);
        IRepairAppointmentRepository appointments = Substitute.For<IRepairAppointmentRepository>();
        IWorkshopVehicleEntryRepository entries = Substitute.For<IWorkshopVehicleEntryRepository>();
        appointments.GetByIdForWorkshopOwnerAsync(
            appointment.Id, ownerId, Arg.Any<CancellationToken>()).Returns(appointment);
        entries.GetByWorkshopAndVehicleIdAsync(
            appointment.WorkshopId, appointment.VehicleId, Arg.Any<CancellationToken>())
            .Returns(existingEntry);

        CheckInWorkshopAppointmentCommandHandler handler = new(appointments, entries);
        WorkshopAppointmentActionResult result = await handler.Handle(
            new CheckInWorkshopAppointmentCommand(ownerId, appointment.Id),
            CancellationToken.None);

        Assert.Equal(WorkshopAppointmentActionResult.Updated, result);
        await appointments.Received(1).SaveCheckInAsync(
            appointment, null, Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task RejectCheckInForAppointmentThatIsNotScheduled()
    {
        Guid ownerId = Guid.NewGuid();
        RepairAppointment appointment = CreateAppointment();
        Assert.True(appointment.TryCheckIn());
        IRepairAppointmentRepository appointments = Substitute.For<IRepairAppointmentRepository>();
        IWorkshopVehicleEntryRepository entries = Substitute.For<IWorkshopVehicleEntryRepository>();
        appointments.GetByIdForWorkshopOwnerAsync(
            appointment.Id, ownerId, Arg.Any<CancellationToken>()).Returns(appointment);

        CheckInWorkshopAppointmentCommandHandler handler = new(appointments, entries);
        WorkshopAppointmentActionResult result = await handler.Handle(
            new CheckInWorkshopAppointmentCommand(ownerId, appointment.Id),
            CancellationToken.None);

        Assert.Equal(WorkshopAppointmentActionResult.InvalidState, result);
        await entries.DidNotReceive().GetByWorkshopAndVehicleIdAsync(
            Arg.Any<Guid>(), Arg.Any<Guid>(), Arg.Any<CancellationToken>());
        await appointments.DidNotReceive().SaveCheckInAsync(
            Arg.Any<RepairAppointment>(), Arg.Any<WorkshopVehicleEntry?>(), Arg.Any<CancellationToken>());
    }

    private static RepairAppointment CreateAppointment() =>
        RepairAppointment.Create(
            Guid.NewGuid(),
            Guid.NewGuid(),
            Guid.NewGuid(),
            new DateOnly(2027, 1, 2),
            "09:00",
            ServiceType.GeneralMechanics,
            null);
}
