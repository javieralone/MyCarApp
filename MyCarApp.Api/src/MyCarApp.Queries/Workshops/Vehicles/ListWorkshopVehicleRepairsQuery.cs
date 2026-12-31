using MediatR;

namespace MyCarApp.Queries.Workshops.Vehicles;

public record ListWorkshopVehicleRepairsQuery(Guid UserId, Guid VehicleId)
    : IRequest<IEnumerable<WorkshopRepairResponse>?>;
