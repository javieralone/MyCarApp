using Microsoft.EntityFrameworkCore;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Infrastructure.Data.Persistence;

namespace MyCarApp.Infrastructure.Data.Repositories;

public class PartsShopRepository : IPartsShopRepository
{
    private readonly MyCarAppDbContext _dbContext;

    public PartsShopRepository(MyCarAppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public Task<PartsShop?> GetByUserIdAsync(Guid userId, CancellationToken ct) =>
        _dbContext.PartsShops.FirstOrDefaultAsync(
            shop => shop.UserId == userId && !shop.IsDeleted, ct);

    public async Task AddAsync(PartsShop shop, CancellationToken ct)
    {
        _dbContext.PartsShops.Add(shop);
        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task UpdateAsync(PartsShop shop, CancellationToken ct)
    {
        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task<IReadOnlyList<PartRequest>> GetAvailableRequestsAsync(
        Guid partsShopId,
        IReadOnlyList<string> supportedBrands,
        IReadOnlyList<PartRequestCategory> supportedCategories,
        CancellationToken ct)
    {
        if (supportedBrands.Count == 0 || supportedCategories.Count == 0)
            return [];

        return await _dbContext.PartRequests
            .AsNoTracking()
            .Where(request => !request.IsDeleted
                && supportedBrands.Contains(request.VehicleBrand)
                && supportedCategories.Contains(request.Category)
                && !_dbContext.PartOffers.Any(offer => offer.PartRequestId == request.Id
                    && offer.PartsShopId == partsShopId
                    && !offer.IsDeleted)
                && !_dbContext.PartsShopRequestDismissals.Any(dismissal =>
                    dismissal.PartRequestId == request.Id
                    && dismissal.PartsShopId == partsShopId
                    && !dismissal.IsDeleted))
            .OrderByDescending(request => request.CreationTime)
            .ToListAsync(ct);
    }

    public async Task<IReadOnlyList<PartOffer>> GetOffersByShopAsync(Guid partsShopId, CancellationToken ct) =>
        await _dbContext.PartOffers
            .AsNoTracking()
            .Include(offer => offer.PartRequest)
            .Where(offer => offer.PartsShopId == partsShopId
                && !offer.IsDeleted
                && offer.PartRequest != null
                && !offer.PartRequest.IsDeleted)
            .OrderByDescending(offer => offer.CreationTime)
            .ToListAsync(ct);

    public Task<PartOffer?> GetOfferByIdForShopAsync(
        Guid partsShopId, Guid offerId, CancellationToken ct) =>
        _dbContext.PartOffers.FirstOrDefaultAsync(
            offer => offer.Id == offerId
                && offer.PartsShopId == partsShopId
                && !offer.IsDeleted,
            ct);

    public async Task AddOffersAsync(IReadOnlyList<PartOffer> offers, CancellationToken ct)
    {
        _dbContext.PartOffers.AddRange(offers);
        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task UpdateOfferAsync(PartOffer offer, CancellationToken ct)
    {
        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task DismissRequestAsync(Guid partsShopId, Guid requestId, CancellationToken ct)
    {
        _dbContext.PartsShopRequestDismissals.Add(new PartsShopRequestDismissal
        {
            Id = Guid.NewGuid(),
            PartsShopId = partsShopId,
            PartRequestId = requestId,
            CreationTime = DateTime.UtcNow,
            IsDeleted = false,
        });
        await _dbContext.SaveChangesAsync(ct);
    }

}
