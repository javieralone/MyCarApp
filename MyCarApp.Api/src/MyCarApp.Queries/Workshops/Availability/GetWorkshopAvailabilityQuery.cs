using MediatR;

namespace MyCarApp.Queries.Workshops.Availability;

public record GetWorkshopAvailabilityQuery(Guid WorkshopId) : IRequest<IEnumerable<WorkshopDayAvailability>>;
