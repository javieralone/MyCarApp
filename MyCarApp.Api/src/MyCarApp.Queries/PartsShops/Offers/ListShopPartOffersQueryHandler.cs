using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Queries.PartsShops.Offers;

public class ListShopPartOffersQueryHandler
    : IRequestHandler<ListShopPartOffersQuery, IReadOnlyList<ShopPartOfferResponse>>
{
    private readonly IPartsShopRepository _partsShopRepository;

    public ListShopPartOffersQueryHandler(IPartsShopRepository partsShopRepository)
    {
        _partsShopRepository = partsShopRepository;
    }

    public async Task<IReadOnlyList<ShopPartOfferResponse>> Handle(
        ListShopPartOffersQuery request, CancellationToken cancellationToken)
    {
        PartsShop? shop = await _partsShopRepository.GetByUserIdAsync(request.UserId, cancellationToken);
        if (shop is null)
            return [];

        IReadOnlyList<PartOffer> offers =
            await _partsShopRepository.GetOffersByShopAsync(shop.Id, cancellationToken);
        return offers
            .Where(offer => offer.PartRequest is not null)
            .Select(offer => new ShopPartOfferResponse(
                offer.Id,
                offer.PartRequestId,
                offer.PartRequest!.Title,
                offer.PartRequest.VehicleBrand,
                offer.PartRequest.VehicleModel,
                offer.Quality,
                offer.Price,
                offer.Brand,
                offer.CreationTime))
            .ToArray();
    }
}
