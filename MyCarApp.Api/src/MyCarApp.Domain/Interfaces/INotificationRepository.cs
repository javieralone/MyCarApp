using MyCarApp.Domain.Entities;

namespace MyCarApp.Domain.Interfaces;

public interface INotificationRepository
{
    Task AddAsync(Notification notification, CancellationToken ct);
    Task<IEnumerable<Notification>> GetByUserIdAsync(Guid userId, CancellationToken ct);
    Task<int> GetUnreadCountAsync(Guid id, CancellationToken ct);
    Task MarkAsReadAsync(Guid id, Guid userId, CancellationToken ct);
    Task MarkAllAsReadAsync(Guid userId, CancellationToken ct);
}
