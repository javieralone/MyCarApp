using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Appointments.Create;

public class CreateAppointmentCommandHandler
    : IRequestHandler<CreateAppointmentCommand, CreateAppointmentCommandResponse>
{
    private readonly IRepairAppointmentRepository _appointmentRepository;

    public CreateAppointmentCommandHandler(IRepairAppointmentRepository appointmentRepository)
    {
        _appointmentRepository = appointmentRepository;
    }

    public async Task<CreateAppointmentCommandResponse> Handle(
        CreateAppointmentCommand request, CancellationToken cancellationToken)
    {
        RepairAppointment appointment = RepairAppointment.Create(
            request.UserId,
            request.Request.VehicleId,
            request.WorkshopId,
            request.Request.AppointmentDate,
            request.Request.TimeSlot,
            request.Request.ServiceType,
            request.Request.Notes);

        await _appointmentRepository.AddAsync(appointment, cancellationToken);

        return new CreateAppointmentCommandResponse(
            Id: appointment.Id,
            VehicleId: appointment.VehicleId,
            WorkshopId: appointment.WorkshopId,
            AppointmentDate: appointment.AppointmentDate,
            TimeSlot: appointment.TimeSlot,
            ServiceType: appointment.ServiceType.ToString(),
            Status: appointment.Status.ToString());
    }
}
