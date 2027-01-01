using MediatR;

namespace MyCarApp.Queries.Workshops.Vehicles;

public record ListWorkshopVehicleHistoryQuery(Guid UserId, Guid VehicleId)
    : IRequest<IEnumerable<WorkshopVehicleHistoryResponse>?>;
