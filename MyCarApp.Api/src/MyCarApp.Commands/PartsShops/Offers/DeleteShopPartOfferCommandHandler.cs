using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.PartsShops.Offers;

public class DeleteShopPartOfferCommandHandler
    : IRequestHandler<DeleteShopPartOfferCommand, bool>
{
    private readonly IPartsShopRepository _partsShopRepository;

    public DeleteShopPartOfferCommandHandler(IPartsShopRepository partsShopRepository)
    {
        _partsShopRepository = partsShopRepository;
    }

    public async Task<bool> Handle(
        DeleteShopPartOfferCommand request, CancellationToken cancellationToken)
    {
        PartsShop? shop = await _partsShopRepository.GetByUserIdAsync(request.UserId, cancellationToken);
        if (shop is null)
            return false;

        PartOffer? offer = await _partsShopRepository.GetOfferByIdForShopAsync(
            shop.Id, request.OfferId, cancellationToken);
        if (offer is null)
            return false;

        offer.Delete();
        await _partsShopRepository.UpdateOfferAsync(offer, cancellationToken);
        return true;
    }
}
