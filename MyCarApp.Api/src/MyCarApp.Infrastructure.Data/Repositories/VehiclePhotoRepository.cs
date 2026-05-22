using Microsoft.EntityFrameworkCore;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Infrastructure.Data.Persistence;

namespace MyCarApp.Infrastructure.Data.Repositories;

public class VehiclePhotoRepository : IVehiclePhotoRepository
{
    private readonly MyCarAppDbContext _dbContext;

    public VehiclePhotoRepository(MyCarAppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IEnumerable<VehiclePhoto>> GetByVehicleIdAsync(Guid vehicleId, CancellationToken ct)
    {
        return await _dbContext.VehiclePhotos
            .Where(p => p.VehicleId == vehicleId && !p.IsDeleted)
            .OrderByDescending(p => p.IsDefault)
            .ThenBy(p => p.CreationTime)
            .ToListAsync(ct);
    }

    public async Task<VehiclePhoto?> GetByIdAsync(Guid id, CancellationToken ct)
    {
        return await _dbContext.VehiclePhotos
            .FirstOrDefaultAsync(p => p.Id == id && !p.IsDeleted, ct);
    }

    public async Task AddAsync(VehiclePhoto photo, CancellationToken ct)
    {
        await _dbContext.VehiclePhotos.AddAsync(photo, ct);
        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task UpdateAsync(VehiclePhoto photo, CancellationToken ct)
    {
        _dbContext.VehiclePhotos.Update(photo);
        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task UpdateRangeAsync(IEnumerable<VehiclePhoto> photos, CancellationToken ct)
    {
        _dbContext.VehiclePhotos.UpdateRange(photos);
        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task DeleteAsync(VehiclePhoto photo, CancellationToken ct)
    {
        photo.IsDeleted = true;
        photo.LastModificationTime = DateTime.UtcNow;
        _dbContext.VehiclePhotos.Update(photo);
        await _dbContext.SaveChangesAsync(ct);
    }
}
