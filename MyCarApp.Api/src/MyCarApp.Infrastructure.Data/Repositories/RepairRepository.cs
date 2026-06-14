using Microsoft.EntityFrameworkCore;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Infrastructure.Data.Persistence;

namespace MyCarApp.Infrastructure.Data.Repositories;

public class RepairRepository : IRepairRepository
{
    private readonly MyCarAppDbContext _dbContext;

    public RepairRepository(MyCarAppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IEnumerable<Repair>> GetByVehicleIdAsync(Guid vehicleId, CancellationToken ct)
    {
        return await _dbContext.Repairs
            .Where(r => r.VehicleId == vehicleId && !r.IsDeleted)
            .OrderByDescending(r => r.RepairDate)
            .ToListAsync(ct);
    }

    public async Task<Repair?> GetByIdAsync(Guid id, CancellationToken ct)
    {
        return await _dbContext.Repairs
            .FirstOrDefaultAsync(r => r.Id == id && !r.IsDeleted, ct);
    }

    public async Task<DateTime?> GetMostRecentDateByVehicleIdAsync(Guid vehicleId, CancellationToken ct)
    {
        return await _dbContext.Repairs
            .Where(r => r.VehicleId == vehicleId && !r.IsDeleted)
            .OrderByDescending(r => r.RepairDate)
            .Select(r => (DateTime?)r.RepairDate)
            .FirstOrDefaultAsync(ct);
    }
}
