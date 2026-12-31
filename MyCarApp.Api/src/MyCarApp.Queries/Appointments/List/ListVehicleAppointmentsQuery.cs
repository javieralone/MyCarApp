using MediatR;

namespace MyCarApp.Queries.Appointments.List;

public record ListVehicleAppointmentsQuery(Guid VehicleId, Guid UserId)
    : IRequest<IEnumerable<VehicleAppointmentResponse>>;
