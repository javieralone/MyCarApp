using MyCarApp.Commands.Appointments.Cancel;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Interfaces;
using NSubstitute;
using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Xunit;

namespace MyCarApp.Commands.Tests.Appointments;

public class CancelAppointmentCommandHandlerShould
{
    private readonly IRepairAppointmentRepository _appointmentRepository =
        Substitute.For<IRepairAppointmentRepository>();
    private readonly CancelAppointmentCommandHandler _handler;

    public CancelAppointmentCommandHandlerShould()
    {
        _handler = new CancelAppointmentCommandHandler(_appointmentRepository);
    }

    [Fact]
    public async Task CancelScheduledAppointmentForItsOwner()
    {
        Guid userId = Guid.NewGuid();
        Guid vehicleId = Guid.NewGuid();
        RepairAppointment appointment = CreateAppointment(userId, vehicleId);
        CancelAppointmentCommand command = new(appointment.Id, vehicleId, userId);
        _appointmentRepository.GetByIdForUserAsync(
                appointment.Id, vehicleId, userId, Arg.Any<CancellationToken>())
            .Returns(appointment);

        await _handler.Handle(command, CancellationToken.None);

        Assert.Equal(AppointmentStatus.Cancelled, appointment.Status);
        await _appointmentRepository.Received(1).UpdateAsync(
            appointment, Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task RejectCancellationWhenAppointmentIsNotScheduled()
    {
        Guid userId = Guid.NewGuid();
        Guid vehicleId = Guid.NewGuid();
        RepairAppointment appointment = CreateAppointment(userId, vehicleId);
        appointment.Status = AppointmentStatus.InRepair;
        CancelAppointmentCommand command = new(appointment.Id, vehicleId, userId);
        _appointmentRepository.GetByIdForUserAsync(
                appointment.Id, vehicleId, userId, Arg.Any<CancellationToken>())
            .Returns(appointment);

        await Assert.ThrowsAsync<InvalidOperationException>(() =>
            _handler.Handle(command, CancellationToken.None));

        await _appointmentRepository.DidNotReceive().UpdateAsync(
            Arg.Any<RepairAppointment>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task RejectCancellationForAppointmentNotOwnedByUser()
    {
        Guid appointmentId = Guid.NewGuid();
        CancelAppointmentCommand command = new(appointmentId, Guid.NewGuid(), Guid.NewGuid());
        _appointmentRepository.GetByIdForUserAsync(
                command.AppointmentId, command.VehicleId, command.UserId, Arg.Any<CancellationToken>())
            .Returns((RepairAppointment?)null);

        await Assert.ThrowsAsync<KeyNotFoundException>(() =>
            _handler.Handle(command, CancellationToken.None));

        await _appointmentRepository.DidNotReceive().UpdateAsync(
            Arg.Any<RepairAppointment>(), Arg.Any<CancellationToken>());
    }

    private static RepairAppointment CreateAppointment(Guid userId, Guid vehicleId) =>
        RepairAppointment.Create(
            userId,
            vehicleId,
            Guid.NewGuid(),
            DateOnly.FromDateTime(DateTime.UtcNow.AddDays(1)),
            "09:00",
            ServiceType.OilChange,
            null);
}
