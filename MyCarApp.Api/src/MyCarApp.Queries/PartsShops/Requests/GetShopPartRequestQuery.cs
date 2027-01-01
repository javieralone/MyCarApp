using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Queries.PartsShops.Requests;

public record GetShopPartRequestQuery(Guid UserId, Guid RequestId)
    : IRequest<ShopPartRequestDetailsResponse?>;

public record ShopPartRequestDetailsResponse(
    Guid Id,
    string Title,
    PartRequestCategory Category,
    string? Description,
    string? PhotoUrl,
    DateTime? CreatedAt,
    string VehicleBrand,
    string VehicleModel,
    string? ChassisNumber,
    string? EngineNumber,
    int Year,
    string? FuelType,
    string? TransmissionType);
