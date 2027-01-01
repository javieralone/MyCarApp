using MediatR;

namespace MyCarApp.Commands.Appointments.Cancel;

public record CancelAppointmentCommand(Guid AppointmentId, Guid VehicleId, Guid UserId) : IRequest<bool>;
