using MyCarApp.Commands.Appointments.Create;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Exceptions;
using MyCarApp.Domain.Interfaces;
using NSubstitute;
using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Xunit;

namespace MyCarApp.Commands.Tests.Appointments;

public class CreateAppointmentCommandHandlerShould
{
    private readonly IRepairAppointmentRepository _appointmentRepository = Substitute.For<IRepairAppointmentRepository>();
    private readonly IVehicleRepository _vehicleRepository = Substitute.For<IVehicleRepository>();
    private readonly IWorkshopRepository _workshopRepository = Substitute.For<IWorkshopRepository>();
    private readonly CreateAppointmentCommandHandler _handler;

    public CreateAppointmentCommandHandlerShould()
    {
        _handler = new CreateAppointmentCommandHandler(
            _appointmentRepository,
            _vehicleRepository,
            _workshopRepository);
    }

    [Fact]
    public async Task CreateAppointmentForOwnedVehicleAndAvailableSlot()
    {
        Guid userId = Guid.NewGuid();
        Guid workshopId = Guid.NewGuid();
        Vehicle vehicle = Vehicle.Create(userId, "Ford", "Focus", "ABC123", null, 2020, 10000, VehicleType.Car);
        Workshop workshop = Workshop.Create("Garage", "Street 1", "123", "garage@example.com", 0, 0);
        CreateAppointmentCommand command = CreateCommand(userId, workshopId, vehicle.Id);

        _vehicleRepository.GetByIdAsync(vehicle.Id, userId, Arg.Any<CancellationToken>())
            .Returns(vehicle);
        _workshopRepository.GetByIdAsync(workshopId, Arg.Any<CancellationToken>())
            .Returns(workshop);
        _appointmentRepository.IsSlotAvailableAsync(
                workshopId,
                command.Request.AppointmentDate,
                command.Request.TimeSlot,
                Arg.Any<CancellationToken>())
            .Returns(true);

        CreateAppointmentCommandResponse response = await _handler.Handle(command, CancellationToken.None);

        Assert.Equal(vehicle.Id, response.VehicleId);
        Assert.Equal(workshopId, response.WorkshopId);
        await _appointmentRepository.Received(1).AddAsync(
            Arg.Is<RepairAppointment>(appointment => appointment.Status == AppointmentStatus.Scheduled),
            Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task RejectAppointmentForVehicleNotOwnedByUser()
    {
        Guid userId = Guid.NewGuid();
        Guid workshopId = Guid.NewGuid();
        Guid vehicleId = Guid.NewGuid();
        CreateAppointmentCommand command = CreateCommand(userId, workshopId, vehicleId);

        _vehicleRepository.GetByIdAsync(vehicleId, userId, Arg.Any<CancellationToken>())
            .Returns((Vehicle?)null);

        await Assert.ThrowsAsync<KeyNotFoundException>(() =>
            _handler.Handle(command, CancellationToken.None));

        await _appointmentRepository.DidNotReceive().AddAsync(
            Arg.Any<RepairAppointment>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task RejectAppointmentForUnavailableSlot()
    {
        Guid userId = Guid.NewGuid();
        Guid workshopId = Guid.NewGuid();
        Vehicle vehicle = Vehicle.Create(userId, "Ford", "Focus", "ABC123", null, 2020, 10000, VehicleType.Car);
        Workshop workshop = Workshop.Create("Garage", "Street 1", "123", "garage@example.com", 0, 0);
        CreateAppointmentCommand command = CreateCommand(userId, workshopId, vehicle.Id);

        _vehicleRepository.GetByIdAsync(vehicle.Id, userId, Arg.Any<CancellationToken>())
            .Returns(vehicle);
        _workshopRepository.GetByIdAsync(workshopId, Arg.Any<CancellationToken>())
            .Returns(workshop);
        _appointmentRepository.IsSlotAvailableAsync(
                workshopId,
                command.Request.AppointmentDate,
                command.Request.TimeSlot,
                Arg.Any<CancellationToken>())
            .Returns(false);

        await Assert.ThrowsAsync<UnavailableAppointmentSlotException>(() =>
            _handler.Handle(command, CancellationToken.None));

        await _appointmentRepository.DidNotReceive().AddAsync(
            Arg.Any<RepairAppointment>(), Arg.Any<CancellationToken>());
    }

    private static CreateAppointmentCommand CreateCommand(Guid userId, Guid workshopId, Guid vehicleId) =>
        new(
            workshopId,
            userId,
            new CreateAppointmentCommandRequest
            {
                VehicleId = vehicleId,
                AppointmentDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(1)),
                TimeSlot = "09:00",
                ServiceType = ServiceType.OilChange
            });
}
