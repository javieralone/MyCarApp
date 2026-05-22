using MediatR;
using MyCarApp.Queries.Vehicles.Photos;

namespace MyCarApp.Queries.Vehicles.Photos.List;

public record ListVehiclePhotosQuery(Guid VehicleId, Guid UserId) : IRequest<IEnumerable<VehiclePhotoResponse>>;
