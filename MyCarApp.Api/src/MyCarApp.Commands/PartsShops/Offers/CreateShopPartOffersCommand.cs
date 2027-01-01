using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Commands.PartsShops.Offers;

public record CreateShopPartOffersCommand(
    Guid UserId,
    Guid RequestId,
    IReadOnlyList<CreateShopPartOfferInput> Offers) : IRequest<bool>;

public record CreateShopPartOfferInput(PartQuality Quality, decimal Price, string? Brand);
