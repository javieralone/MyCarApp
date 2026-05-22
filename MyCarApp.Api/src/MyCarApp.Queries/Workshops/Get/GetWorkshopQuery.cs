using MediatR;

namespace MyCarApp.Queries.Workshops.Get;

public record GetWorkshopQuery(Guid WorkshopId) : IRequest<WorkshopDetailResponse>;
