using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.PartsShops.Offers;

public class CreateShopPartOffersCommandHandler
    : IRequestHandler<CreateShopPartOffersCommand, bool>
{
    private readonly IPartsShopRepository _partsShopRepository;

    public CreateShopPartOffersCommandHandler(IPartsShopRepository partsShopRepository)
    {
        _partsShopRepository = partsShopRepository;
    }

    public async Task<bool> Handle(
        CreateShopPartOffersCommand request, CancellationToken cancellationToken)
    {
        if (request.Offers.Count == 0
            || request.Offers.Any(offer => offer.Price <= 0)
            || request.Offers.Select(offer => offer.Quality).Distinct().Count() != request.Offers.Count)
            return false;

        PartsShop? shop = await _partsShopRepository.GetByUserIdAsync(request.UserId, cancellationToken);
        if (shop is null)
            return false;

        IReadOnlyList<PartRequest> available = await _partsShopRepository.GetAvailableRequestsAsync(
            shop.Id,
            shop.GetSupportedBrandList(),
            shop.GetSupportedCategoryList(),
            cancellationToken);
        if (!available.Any(item => item.Id == request.RequestId))
            return false;

        List<PartOffer> offers = request.Offers.Select(offer => new PartOffer
        {
            Id = Guid.NewGuid(),
            PartRequestId = request.RequestId,
            PartsShopId = shop.Id,
            Quality = offer.Quality,
            Price = offer.Price,
            Brand = string.IsNullOrWhiteSpace(offer.Brand) ? null : offer.Brand.Trim(),
            CreationTime = DateTime.UtcNow,
            IsDeleted = false,
        }).ToList();
        await _partsShopRepository.AddOffersAsync(offers, cancellationToken);
        return true;
    }
}
