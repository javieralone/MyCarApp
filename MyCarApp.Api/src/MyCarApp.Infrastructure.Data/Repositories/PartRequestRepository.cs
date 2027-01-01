using Microsoft.EntityFrameworkCore;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Infrastructure.Data.Persistence;

namespace MyCarApp.Infrastructure.Data.Repositories;

public class PartRequestRepository : IPartRequestRepository
{
    private readonly MyCarAppDbContext _dbContext;

    public PartRequestRepository(MyCarAppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<PartRequest>> GetByWorkshopAndVehicleAsync(
        Guid workshopId, Guid vehicleId, CancellationToken ct) =>
        await _dbContext.PartRequests
            .AsNoTracking()
            .Where(request => request.WorkshopId == workshopId
                && request.VehicleId == vehicleId
                && !request.IsDeleted)
            .OrderByDescending(request => request.CreationTime)
            .ToListAsync(ct);

    public Task<PartRequest?> GetByIdForWorkshopAsync(
        Guid workshopId, Guid vehicleId, Guid requestId, CancellationToken ct) =>
        _dbContext.PartRequests.FirstOrDefaultAsync(
            request => request.Id == requestId
                && request.WorkshopId == workshopId
                && request.VehicleId == vehicleId
                && !request.IsDeleted,
            ct);

    public async Task<IReadOnlyList<PartOffer>> GetOffersByRequestAsync(
        Guid requestId, CancellationToken ct) =>
        await _dbContext.PartOffers
            .AsNoTracking()
            .Include(offer => offer.PartsShop)
            .Where(offer => offer.PartRequestId == requestId
                && !offer.IsDeleted
                && offer.PartsShop != null
                && !offer.PartsShop.IsDeleted)
            .OrderBy(offer => offer.Price)
            .ToListAsync(ct);

    public async Task<IReadOnlyList<PartOffer>> GetOffersByRequestAndShopAsync(
        Guid requestId, Guid partsShopId, CancellationToken ct) =>
        await _dbContext.PartOffers
            .AsNoTracking()
            .Include(offer => offer.PartsShop)
            .Where(offer => offer.PartRequestId == requestId
                && offer.PartsShopId == partsShopId
                && !offer.IsDeleted
                && offer.PartsShop != null
                && !offer.PartsShop.IsDeleted)
            .OrderBy(offer => offer.Price)
            .ToListAsync(ct);

    public async Task AddAsync(PartRequest request, CancellationToken ct)
    {
        _dbContext.PartRequests.Add(request);
        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task UpdateAsync(PartRequest request, CancellationToken ct)
    {
        await _dbContext.SaveChangesAsync(ct);
    }
}
