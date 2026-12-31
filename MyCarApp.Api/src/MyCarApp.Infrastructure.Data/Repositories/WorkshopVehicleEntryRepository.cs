using Microsoft.EntityFrameworkCore;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Infrastructure.Data.Persistence;

namespace MyCarApp.Infrastructure.Data.Repositories;

public class WorkshopVehicleEntryRepository : IWorkshopVehicleEntryRepository
{
    private readonly MyCarAppDbContext _dbContext;

    public WorkshopVehicleEntryRepository(MyCarAppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IEnumerable<WorkshopVehicleEntry>> GetByWorkshopIdAsync(Guid workshopId, CancellationToken ct)
    {
        return await _dbContext.WorkshopVehicleEntries
            .Include(entry => entry.Vehicle)
            .Where(entry => entry.WorkshopId == workshopId && !entry.IsDeleted && entry.Status == "Entered")
            .OrderByDescending(entry => entry.EnteredAt)
            .ToListAsync(ct);
    }

    public async Task<WorkshopVehicleEntry?> GetByWorkshopAndVehicleIdAsync(Guid workshopId, Guid vehicleId, CancellationToken ct)
    {
        return await _dbContext.WorkshopVehicleEntries
            .Include(entry => entry.Vehicle)
            .FirstOrDefaultAsync(entry => entry.WorkshopId == workshopId
                && entry.VehicleId == vehicleId && !entry.IsDeleted && entry.Status == "Entered", ct);
    }

    public async Task AddAsync(WorkshopVehicleEntry entry, CancellationToken ct)
    {
        _dbContext.WorkshopVehicleEntries.Add(entry);
        await _dbContext.SaveChangesAsync(ct);
    }
}
