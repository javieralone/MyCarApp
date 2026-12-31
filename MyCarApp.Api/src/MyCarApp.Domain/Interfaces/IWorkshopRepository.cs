using MyCarApp.Domain.Entities;

namespace MyCarApp.Domain.Interfaces;

public interface IWorkshopRepository
{
    Task<IEnumerable<Workshop>> SearchAsync(string? serviceType, CancellationToken ct);
    Task<Workshop?> GetByIdAsync(Guid id, CancellationToken ct);
    Task<Workshop?> GetByOwnerUserIdAsync(Guid userId, CancellationToken ct);
    Task AddAsync(Workshop workshop, CancellationToken ct);
    Task UpdateAsync(Workshop workshop, CancellationToken ct);
}
