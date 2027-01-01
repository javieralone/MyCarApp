using MediatR;

namespace MyCarApp.Commands.PartsShops.Offers;

public record DeleteShopPartOfferCommand(Guid UserId, Guid OfferId) : IRequest<bool>;
