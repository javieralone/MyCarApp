using MediatR;

namespace MyCarApp.Queries.Repairs.List;

public record ListVehicleRepairsQuery(Guid VehicleId, Guid UserId) : IRequest<IEnumerable<RepairSummaryResponse>>;
