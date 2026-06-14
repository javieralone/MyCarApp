using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Infrastructure.Data.Persistence;

namespace MyCarApp.Infrastructure.Data.Repositories;

public class EmailNotificationRepository : IEmailNotificationRepository
{
    private readonly MyCarAppDbContext _dbContext;

    public EmailNotificationRepository(MyCarAppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task AddAsync(EmailNotification notification, CancellationToken ct)
    {
        await _dbContext.EmailNotifications.AddAsync(notification, ct);
        await _dbContext.SaveChangesAsync(ct);
    }
}
