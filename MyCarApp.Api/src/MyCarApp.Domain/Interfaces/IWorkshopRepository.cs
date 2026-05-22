using MyCarApp.Domain.Entities;

namespace MyCarApp.Domain.Interfaces;

public interface IWorkshopRepository
{
    Task<IEnumerable<Workshop>> SearchAsync(string? serviceType, CancellationToken ct);
    Task<Workshop?> GetByIdAsync(Guid id, CancellationToken ct);
}
