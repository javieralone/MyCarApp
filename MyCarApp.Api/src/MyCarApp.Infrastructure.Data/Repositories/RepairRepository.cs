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
            .Where(r => r.VehicleId == vehicleId && !r.IsDeleted && !r.IsDraft)
            .OrderByDescending(r => r.RepairDate)
            .ToListAsync(ct);
    }

    public async Task<IEnumerable<Repair>> GetByVehicleAndWorkshopIdAsync(Guid vehicleId, Guid workshopId, CancellationToken ct)
    {
        return await _dbContext.Repairs
            .Where(r => r.VehicleId == vehicleId && r.WorkshopId == workshopId
                && !r.IsDeleted && r.IsDraft)
            .OrderByDescending(r => r.RepairDate)
            .ToListAsync(ct);
    }

    public async Task<Repair?> GetDraftByIdAsync(
        Guid repairId, Guid vehicleId, Guid workshopId, CancellationToken ct)
    {
        return await _dbContext.Repairs.FirstOrDefaultAsync(
            repair => repair.Id == repairId
                && repair.VehicleId == vehicleId
                && repair.WorkshopId == workshopId
                && repair.IsDraft
                && !repair.IsDeleted,
            ct);
    }

    public async Task<IReadOnlyDictionary<Guid, (int Count, double TotalCost)>> GetWorkshopRepairSummariesAsync(
        Guid workshopId, IEnumerable<Guid> vehicleIds, CancellationToken ct)
    {
        Guid[] requestedVehicleIds = vehicleIds.Distinct().ToArray();
        if (requestedVehicleIds.Length == 0)
            return new Dictionary<Guid, (int Count, double TotalCost)>();

        var summaries = await _dbContext.Repairs
            .Where(repair => repair.WorkshopId == workshopId
                && requestedVehicleIds.Contains(repair.VehicleId)
                && repair.IsDraft
                && !repair.IsDeleted)
            .GroupBy(repair => repair.VehicleId)
            .Select(group => new
            {
                VehicleId = group.Key,
                Count = group.Count(),
                TotalCost = group.Sum(repair => repair.Cost),
            })
            .ToListAsync(ct);

        return summaries.ToDictionary(
            summary => summary.VehicleId,
            summary => (summary.Count, summary.TotalCost));
    }

    public async Task<Repair?> GetByIdAsync(Guid id, CancellationToken ct)
    {
        return await _dbContext.Repairs
            .FirstOrDefaultAsync(r => r.Id == id && !r.IsDeleted && !r.IsDraft, ct);
    }

    public async Task<DateTime?> GetMostRecentDateByVehicleIdAsync(Guid vehicleId, CancellationToken ct)
    {
        return await _dbContext.Repairs
            .Where(r => r.VehicleId == vehicleId && !r.IsDeleted && !r.IsDraft)
            .OrderByDescending(r => r.RepairDate)
            .Select(r => (DateTime?)r.RepairDate)
            .FirstOrDefaultAsync(ct);
    }

    public async Task AddAsync(Repair repair, CancellationToken ct)
    {
        _dbContext.Repairs.Add(repair);
        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task UpdateAsync(Repair repair, CancellationToken ct)
    {
        await _dbContext.SaveChangesAsync(ct);
    }
}
