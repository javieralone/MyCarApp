using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Exceptions;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Appointments.Create;

public class CreateAppointmentCommandHandler
    : IRequestHandler<CreateAppointmentCommand, CreateAppointmentCommandResponse>
{
    private readonly IRepairAppointmentRepository _appointmentRepository;
    private readonly IVehicleRepository _vehicleRepository;
    private readonly IWorkshopRepository _workshopRepository;

    public CreateAppointmentCommandHandler(
        IRepairAppointmentRepository appointmentRepository,
        IVehicleRepository vehicleRepository,
        IWorkshopRepository workshopRepository)
    {
        _appointmentRepository = appointmentRepository;
        _vehicleRepository = vehicleRepository;
        _workshopRepository = workshopRepository;
    }

    public async Task<CreateAppointmentCommandResponse> Handle(
        CreateAppointmentCommand request, CancellationToken cancellationToken)
    {
        Vehicle? vehicle = await _vehicleRepository.GetByIdAsync(
            request.Request.VehicleId, request.UserId, cancellationToken);
        if (vehicle is null)
            throw new KeyNotFoundException($"Vehicle {request.Request.VehicleId} not found.");

        Workshop? workshop = await _workshopRepository.GetByIdAsync(
            request.WorkshopId, cancellationToken);
        if (workshop is null)
            throw new KeyNotFoundException($"Workshop {request.WorkshopId} not found.");

        bool slotAvailable = await _appointmentRepository.IsSlotAvailableAsync(
            request.WorkshopId,
            request.Request.AppointmentDate,
            request.Request.TimeSlot,
            cancellationToken);
        if (!slotAvailable)
            throw new UnavailableAppointmentSlotException();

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
