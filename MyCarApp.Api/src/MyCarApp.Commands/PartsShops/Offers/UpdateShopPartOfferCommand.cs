using MediatR;

namespace MyCarApp.Commands.PartsShops.Offers;

public record UpdateShopPartOfferCommand(
    Guid UserId,
    Guid OfferId,
    decimal Price,
    string? Brand) : IRequest<bool>;
