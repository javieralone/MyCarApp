using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Appointments.Cancel;

public class CancelAppointmentCommandHandler : IRequestHandler<CancelAppointmentCommand, bool>
{
    private readonly IRepairAppointmentRepository _appointmentRepository;

    public CancelAppointmentCommandHandler(IRepairAppointmentRepository appointmentRepository)
    {
        _appointmentRepository = appointmentRepository;
    }

    public async Task<bool> Handle(
        CancelAppointmentCommand request, CancellationToken cancellationToken)
    {
        RepairAppointment? appointment = await _appointmentRepository.GetByIdForUserAsync(
            request.AppointmentId, request.VehicleId, request.UserId, cancellationToken);
        if (appointment is null)
            throw new KeyNotFoundException($"Appointment {request.AppointmentId} not found.");

        appointment.Cancel();
        await _appointmentRepository.UpdateAsync(appointment, cancellationToken);
        return true;
    }
}
