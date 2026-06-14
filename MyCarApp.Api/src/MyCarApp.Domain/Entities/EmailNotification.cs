using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Domain.Entities;

public class EmailNotification
{
    public Guid Id { get; set; }
    public string To { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public EmailNotificationType Type { get; set; }
    public EmailNotificationStatus Status { get; set; }
    public DateTime? SentAt { get; set; }
    public DateTime CreatedAt { get; set; }
}
