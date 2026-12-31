using MediatR;

namespace MyCarApp.Queries.Workshops.Vehicles;

public record ListMyWorkshopVehiclesQuery(Guid UserId) : IRequest<IEnumerable<WorkshopVehicleResponse>?>;
