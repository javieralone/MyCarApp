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
}
