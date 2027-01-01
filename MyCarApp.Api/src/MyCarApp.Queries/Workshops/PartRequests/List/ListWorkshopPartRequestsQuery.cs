using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Queries.Workshops.PartRequests.List;

public record ListWorkshopPartRequestsQuery(Guid UserId, Guid VehicleId)
    : IRequest<IReadOnlyList<WorkshopPartRequestSummaryResponse>?>;

public record WorkshopPartRequestSummaryResponse(
    Guid Id,
    string Title,
    PartRequestCategory Category,
    string? Description,
    string? PhotoUrl,
    DateTime? CreatedAt);
