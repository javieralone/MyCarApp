using MediatR;

namespace MyCarApp.Queries.VehicleReminders.Get;

public record GetVehicleRemindersQuery(Guid VehicleId, Guid UserId) : IRequest<VehicleRemindersResponse?>;
