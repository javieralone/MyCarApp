using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Queries.PartsShops.Requests;

public record ListShopPartRequestsQuery(Guid UserId)
    : IRequest<IReadOnlyList<ShopPartRequestSummaryResponse>>;

public record ShopPartRequestSummaryResponse(
    Guid Id,
    string Title,
    PartRequestCategory Category,
    string? Description,
    string? PhotoUrl,
    DateTime? CreatedAt,
    string VehicleBrand,
    string VehicleModel,
    int Year);
