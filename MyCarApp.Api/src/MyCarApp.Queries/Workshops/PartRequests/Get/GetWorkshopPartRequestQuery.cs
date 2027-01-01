using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Queries.Workshops.PartRequests.Get;

public record GetWorkshopPartRequestQuery(Guid UserId, Guid VehicleId, Guid PartRequestId)
    : IRequest<WorkshopPartRequestDetailsResponse?>;

public record WorkshopPartRequestDetailsResponse(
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
    string? TransmissionType,
    IReadOnlyList<WorkshopPartOfferSummaryResponse> Offers);

public record WorkshopPartOfferSummaryResponse(
    Guid PartsShopId,
    string PartsShopName,
    PartQuality Quality,
    decimal Price,
    string? Brand);
