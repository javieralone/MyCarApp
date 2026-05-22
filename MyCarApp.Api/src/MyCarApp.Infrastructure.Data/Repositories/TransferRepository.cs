using Microsoft.EntityFrameworkCore;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Infrastructure.Data.Persistence;

namespace MyCarApp.Infrastructure.Data.Repositories;

public class TransferRepository : ITransferRepository
{
    private readonly MyCarAppDbContext _dbContext;

    public TransferRepository(MyCarAppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task AddAsync(Transfer transfer, CancellationToken ct)
    {
        await _dbContext.Transfers.AddAsync(transfer, ct);
        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task<Transfer?> GetByIdAsync(Guid id, CancellationToken ct)
    {
        return await _dbContext.Transfers
            .FirstOrDefaultAsync(t => t.Id == id && !t.IsDeleted, ct);
    }

    public async Task<Transfer?> GetPendingByVehicleIdAsync(Guid vehicleId, CancellationToken ct)
    {
        return await _dbContext.Transfers
            .FirstOrDefaultAsync(t => t.VehicleId == vehicleId
                && t.Status == TransferStatus.Pending
                && !t.IsDeleted, ct);
    }

    public async Task<IEnumerable<Transfer>> GetPendingByVehicleIdsAsync(IEnumerable<Guid> vehicleIds, CancellationToken ct)
    {
        List<Guid> ids = vehicleIds.ToList();
        return await _dbContext.Transfers
            .Where(t => ids.Contains(t.VehicleId)
                && t.Status == TransferStatus.Pending
                && !t.IsDeleted)
            .ToListAsync(ct);
    }

    public async Task UpdateAsync(Transfer transfer, CancellationToken ct)
    {
        _dbContext.Transfers.Update(transfer);
        await _dbContext.SaveChangesAsync(ct);
    }
}
