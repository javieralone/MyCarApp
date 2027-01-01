using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Domain.Interfaces;

public interface IPartsShopRepository
{
    Task<PartsShop?> GetByUserIdAsync(Guid userId, CancellationToken ct);
    Task AddAsync(PartsShop shop, CancellationToken ct);
    Task UpdateAsync(PartsShop shop, CancellationToken ct);
    Task<IReadOnlyList<PartRequest>> GetAvailableRequestsAsync(
        Guid partsShopId,
        IReadOnlyList<string> supportedBrands,
        IReadOnlyList<PartRequestCategory> supportedCategories,
        CancellationToken ct);
    Task<IReadOnlyList<PartOffer>> GetOffersByShopAsync(Guid partsShopId, CancellationToken ct);
    Task<PartOffer?> GetOfferByIdForShopAsync(Guid partsShopId, Guid offerId, CancellationToken ct);
    Task AddOffersAsync(IReadOnlyList<PartOffer> offers, CancellationToken ct);
    Task UpdateOfferAsync(PartOffer offer, CancellationToken ct);
    Task DismissRequestAsync(Guid partsShopId, Guid requestId, CancellationToken ct);
}
