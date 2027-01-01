using Microsoft.EntityFrameworkCore;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;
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
            .Where(entry => entry.WorkshopId == workshopId
                && !entry.IsDeleted
                && entry.Status != VehicleStatus.PickedUp)
            .OrderByDescending(entry => entry.EnteredAt)
            .ToListAsync(ct);
    }

    public async Task<WorkshopVehicleEntry?> GetByWorkshopAndVehicleIdAsync(Guid workshopId, Guid vehicleId, CancellationToken ct)
    {
        return await _dbContext.WorkshopVehicleEntries
            .Include(entry => entry.Vehicle)
            .FirstOrDefaultAsync(entry => entry.WorkshopId == workshopId
                && entry.VehicleId == vehicleId && !entry.IsDeleted
                && entry.Status != VehicleStatus.PickedUp, ct);
    }

    public async Task AddAsync(WorkshopVehicleEntry entry, CancellationToken ct)
    {
        _dbContext.WorkshopVehicleEntries.Add(entry);
        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task<WorkshopVehicleEntryUpdateResult> TransitionStatusAsync(
        Guid workshopId, Guid vehicleId, VehicleStatus nextStatus, CancellationToken ct)
    {
        WorkshopVehicleEntry? entry = await _dbContext.WorkshopVehicleEntries
            .FirstOrDefaultAsync(
                value => value.WorkshopId == workshopId
                    && value.VehicleId == vehicleId
                    && !value.IsDeleted,
                ct);
        if (entry is null)
            return WorkshopVehicleEntryUpdateResult.NotFound;

        if (!entry.TryTransitionTo(nextStatus))
            return WorkshopVehicleEntryUpdateResult.InvalidTransition;

        if (nextStatus == VehicleStatus.PickedUp)
        {
            List<Repair> drafts = await _dbContext.Repairs
                .Where(repair => repair.WorkshopId == workshopId
                    && repair.VehicleId == vehicleId
                    && repair.IsDraft
                    && !repair.IsDeleted)
                .ToListAsync(ct);
            foreach (Repair draft in drafts)
                draft.IsDraft = false;

            entry.IsDeleted = true;
        }

        await _dbContext.SaveChangesAsync(ct);
        return WorkshopVehicleEntryUpdateResult.Updated;
    }

    public async Task<WorkshopVehicleEntryUpdateResult> CloseWithoutServiceAsync(
        Guid workshopId, Guid vehicleId, CancellationToken ct)
    {
        WorkshopVehicleEntry? entry = await _dbContext.WorkshopVehicleEntries
            .FirstOrDefaultAsync(
                value => value.WorkshopId == workshopId
                    && value.VehicleId == vehicleId
                    && !value.IsDeleted,
                ct);
        if (entry is null)
            return WorkshopVehicleEntryUpdateResult.NotFound;
        if (entry.Status != VehicleStatus.CheckedIn)
            return WorkshopVehicleEntryUpdateResult.InvalidTransition;

        List<Repair> drafts = await _dbContext.Repairs
            .Where(repair => repair.WorkshopId == workshopId
                && repair.VehicleId == vehicleId
                && repair.IsDraft
                && !repair.IsDeleted)
            .ToListAsync(ct);
        foreach (Repair draft in drafts)
        {
            draft.IsDeleted = true;
            draft.LastModificationTime = DateTime.UtcNow;
        }

        entry.IsDeleted = true;
        entry.LastModificationTime = DateTime.UtcNow;
        await _dbContext.SaveChangesAsync(ct);
        return WorkshopVehicleEntryUpdateResult.Updated;
    }
}
