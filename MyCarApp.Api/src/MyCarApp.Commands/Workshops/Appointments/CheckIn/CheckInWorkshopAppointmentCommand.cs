using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Commands.Workshops.Appointments.CheckIn;

public record CheckInWorkshopAppointmentCommand(Guid UserId, Guid AppointmentId)
    : IRequest<WorkshopAppointmentActionResult>;
