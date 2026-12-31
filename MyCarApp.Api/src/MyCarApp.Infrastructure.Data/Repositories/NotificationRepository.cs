using Microsoft.EntityFrameworkCore;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Infrastructure.Data.Persistence;

namespace MyCarApp.Infrastructure.Data.Repositories;

public class NotificationRepository : INotificationRepository
{
    private readonly MyCarAppDbContext _dbContext;

    public NotificationRepository(MyCarAppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task AddAsync(Notification notification, CancellationToken ct)
    {
        await _dbContext.Notifications.AddAsync(notification, ct);
        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task<IEnumerable<Notification>> GetByUserIdAsync(Guid userId, CancellationToken ct)
    {
        return await _dbContext.Notifications
            .Where(n => n.UserId == userId && !n.IsDeleted)
            .OrderByDescending(n => n.CreationTime)
            .ToListAsync(ct);
    }

    public async Task<int> GetUnreadCountAsync(Guid userId, CancellationToken ct)
    {
        return await _dbContext.Notifications
            .CountAsync(n => n.UserId == userId && !n.IsRead && !n.IsDeleted, ct);
    }

    public async Task MarkAsReadAsync(Guid id, Guid userId, CancellationToken ct)
    {
        Notification? notification = await _dbContext.Notifications
            .FirstOrDefaultAsync(n => n.Id == id && n.UserId == userId && !n.IsDeleted, ct);

        if (notification is not null)
        {
            notification.MarkAsRead();
            await _dbContext.SaveChangesAsync(ct);
        }
    }

    public async Task MarkAllAsReadAsync(Guid userId, CancellationToken ct)
    {
        List<Notification> notifications = await _dbContext.Notifications
            .Where(n => n.UserId == userId && !n.IsRead && !n.IsDeleted)
            .ToListAsync(ct);

        foreach (Notification notification in notifications)
        {
            notification.MarkAsRead();
        }

        await _dbContext.SaveChangesAsync(ct);
    }
}
