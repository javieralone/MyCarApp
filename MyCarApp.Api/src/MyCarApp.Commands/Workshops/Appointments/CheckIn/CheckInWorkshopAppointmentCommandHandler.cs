using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Workshops.Appointments.CheckIn;

public class CheckInWorkshopAppointmentCommandHandler
    : IRequestHandler<CheckInWorkshopAppointmentCommand, WorkshopAppointmentActionResult>
{
    private readonly IRepairAppointmentRepository _appointmentRepository;
    private readonly IWorkshopVehicleEntryRepository _entryRepository;

    public CheckInWorkshopAppointmentCommandHandler(
        IRepairAppointmentRepository appointmentRepository,
        IWorkshopVehicleEntryRepository entryRepository)
    {
        _appointmentRepository = appointmentRepository;
        _entryRepository = entryRepository;
    }

    public async Task<WorkshopAppointmentActionResult> Handle(
        CheckInWorkshopAppointmentCommand request, CancellationToken cancellationToken)
    {
        RepairAppointment? appointment = await _appointmentRepository.GetByIdForWorkshopOwnerAsync(
            request.AppointmentId, request.UserId, cancellationToken);
        if (appointment is null)
            return WorkshopAppointmentActionResult.NotFound;

        if (!appointment.TryCheckIn())
            return WorkshopAppointmentActionResult.InvalidState;

        WorkshopVehicleEntry? entry = await _entryRepository.GetByWorkshopAndVehicleIdAsync(
            appointment.WorkshopId, appointment.VehicleId, cancellationToken);
        WorkshopVehicleEntry? newEntry = entry is null
            ? WorkshopVehicleEntry.Create(appointment.WorkshopId, appointment.VehicleId)
            : null;

        await _appointmentRepository.SaveCheckInAsync(appointment, newEntry, cancellationToken);
        return WorkshopAppointmentActionResult.Updated;
    }
}
