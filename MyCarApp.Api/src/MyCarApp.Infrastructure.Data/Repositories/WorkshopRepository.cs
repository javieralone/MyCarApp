using Microsoft.EntityFrameworkCore;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Infrastructure.Data.Persistence;

namespace MyCarApp.Infrastructure.Data.Repositories;

public class WorkshopRepository : IWorkshopRepository
{
    private readonly MyCarAppDbContext _dbContext;

    public WorkshopRepository(MyCarAppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IEnumerable<Workshop>> SearchAsync(string? serviceType, CancellationToken ct)
    {
        return await _dbContext.Workshops
            .Where(w => !w.IsDeleted)
            .ToListAsync(ct);
    }

    public async Task<Workshop?> GetByIdAsync(Guid id, CancellationToken ct)
    {
        return await _dbContext.Workshops
            .FirstOrDefaultAsync(w => w.Id == id && !w.IsDeleted, ct);
    }

    public async Task<Workshop?> GetByOwnerUserIdAsync(Guid userId, CancellationToken ct)
    {
        return await _dbContext.Workshops
            .FirstOrDefaultAsync(w => w.OwnerUserId == userId && !w.IsDeleted, ct);
    }

    public async Task AddAsync(Workshop workshop, CancellationToken ct)
    {
        _dbContext.Workshops.Add(workshop);
        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task UpdateAsync(Workshop workshop, CancellationToken ct)
    {
        _dbContext.Workshops.Update(workshop);
        await _dbContext.SaveChangesAsync(ct);
    }
}
