using MediatR;
using MyCarApp.Queries.Repairs.List;

namespace MyCarApp.Queries.Repairs.Get;

public record GetRepairQuery(Guid RepairId, Guid VehicleId, Guid UserId) : IRequest<RepairResponse>;
