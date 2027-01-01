using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Queries.PartsShops.Offers;

public record ListShopPartOffersQuery(Guid UserId) : IRequest<IReadOnlyList<ShopPartOfferResponse>>;

public record ShopPartOfferResponse(
    Guid Id,
    Guid PartRequestId,
    string PartTitle,
    string VehicleBrand,
    string VehicleModel,
    PartQuality Quality,
    decimal Price,
    string? Brand,
    DateTime? CreatedAt);
