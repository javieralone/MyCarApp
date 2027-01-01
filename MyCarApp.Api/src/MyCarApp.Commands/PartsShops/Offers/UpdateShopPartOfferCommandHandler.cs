using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.PartsShops.Offers;

public class UpdateShopPartOfferCommandHandler
    : IRequestHandler<UpdateShopPartOfferCommand, bool>
{
    private readonly IPartsShopRepository _partsShopRepository;

    public UpdateShopPartOfferCommandHandler(IPartsShopRepository partsShopRepository)
    {
        _partsShopRepository = partsShopRepository;
    }

    public async Task<bool> Handle(
        UpdateShopPartOfferCommand request, CancellationToken cancellationToken)
    {
        if (request.Price <= 0)
            return false;

        PartsShop? shop = await _partsShopRepository.GetByUserIdAsync(request.UserId, cancellationToken);
        if (shop is null)
            return false;

        PartOffer? offer = await _partsShopRepository.GetOfferByIdForShopAsync(
            shop.Id, request.OfferId, cancellationToken);
        if (offer is null)
            return false;

        offer.Price = request.Price;
        offer.Brand = string.IsNullOrWhiteSpace(request.Brand) ? null : request.Brand.Trim();
        await _partsShopRepository.UpdateOfferAsync(offer, cancellationToken);
        return true;
    }
}
