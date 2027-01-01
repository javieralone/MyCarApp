using MediatR;

namespace MyCarApp.Queries.Workshops.Vehicles;

public record GetWorkshopVehicleDetailsQuery(Guid UserId, Guid VehicleId)
    : IRequest<WorkshopVehicleDetailsResponse?>;
