using MediatR;
using MyCarApp.Queries.Vehicles;

namespace MyCarApp.Queries.Vehicles.List;

public record ListVehiclesQuery(Guid UserId) : IRequest<IEnumerable<VehicleResponse>>;
