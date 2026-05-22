using MediatR;

namespace MyCarApp.Queries.VehicleDetails.Get;

public record GetVehicleDetailsQuery(Guid VehicleId, Guid UserId) : IRequest<VehicleDetailsResponse?>;
