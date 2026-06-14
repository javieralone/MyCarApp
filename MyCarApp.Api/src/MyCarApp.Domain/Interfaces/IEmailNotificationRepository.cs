using MyCarApp.Domain.Entities;

namespace MyCarApp.Domain.Interfaces;

public interface IEmailNotificationRepository
{
    Task AddAsync(EmailNotification notification, CancellationToken ct);
}
