using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Commands.Workshops.Appointments.Cancel;

public record CancelWorkshopAppointmentCommand(Guid UserId, Guid AppointmentId)
    : IRequest<WorkshopAppointmentActionResult>;
