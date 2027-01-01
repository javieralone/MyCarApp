using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Workshops.Appointments.Cancel;

public class CancelWorkshopAppointmentCommandHandler
    : IRequestHandler<CancelWorkshopAppointmentCommand, WorkshopAppointmentActionResult>
{
    private readonly IRepairAppointmentRepository _appointmentRepository;

    public CancelWorkshopAppointmentCommandHandler(IRepairAppointmentRepository appointmentRepository)
    {
        _appointmentRepository = appointmentRepository;
    }

    public async Task<WorkshopAppointmentActionResult> Handle(
        CancelWorkshopAppointmentCommand request, CancellationToken cancellationToken)
    {
        RepairAppointment? appointment = await _appointmentRepository.GetByIdForWorkshopOwnerAsync(
            request.AppointmentId, request.UserId, cancellationToken);
        if (appointment is null)
            return WorkshopAppointmentActionResult.NotFound;

        if (!appointment.TryCancel())
            return WorkshopAppointmentActionResult.InvalidState;

        await _appointmentRepository.UpdateAsync(appointment, cancellationToken);
        return WorkshopAppointmentActionResult.Updated;
    }
}
