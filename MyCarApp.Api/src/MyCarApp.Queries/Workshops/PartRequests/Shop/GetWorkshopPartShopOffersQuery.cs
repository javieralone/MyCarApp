using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Queries.Workshops.PartRequests.Shop;

public record GetWorkshopPartShopOffersQuery(
    Guid UserId, Guid VehicleId, Guid PartRequestId, Guid PartsShopId)
    : IRequest<WorkshopPartShopOffersResponse?>;

public record WorkshopPartShopOffersResponse(
    string Name,
    string Address,
    string PhoneNumber,
    string Email,
    string PartTitle,
    IReadOnlyList<WorkshopPartShopOfferResponse> Offers);

public record WorkshopPartShopOfferResponse(PartQuality Quality, decimal Price, string? Brand);
