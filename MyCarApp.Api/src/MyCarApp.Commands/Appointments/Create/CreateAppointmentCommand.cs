using MediatR;

namespace MyCarApp.Commands.Appointments.Create;

public record CreateAppointmentCommand(Guid WorkshopId, Guid UserId, CreateAppointmentCommandRequest Request)
    : IRequest<CreateAppointmentCommandResponse>;
