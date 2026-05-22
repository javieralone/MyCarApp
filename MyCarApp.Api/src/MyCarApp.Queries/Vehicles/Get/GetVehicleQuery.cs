using MediatR;
using MyCarApp.Queries.Vehicles;

namespace MyCarApp.Queries.Vehicles.Get;

public record GetVehicleQuery(Guid Id, Guid UserId) : IRequest<VehicleResponse>;
