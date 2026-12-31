using MyCarApp.Domain.Entities.Abstractions;

namespace MyCarApp.Domain.Entities;

public class Notification : EntityBase
{
    public Guid UserId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public bool IsRead { get; set; }
    public Guid? RelatedVehicleId { get; set; }
    public Guid? RelatedTransferId { get; set; }

    private Notification() { }

    public static Notification Create(
        Guid userId,
        string title,
        string message,
        string type,
        Guid? relatedVehicleId,
        Guid? relatedTransferId = null)
    {
        Notification notification = new();
        notification.Id = Guid.NewGuid(); 
        notification.UserId = userId;
        notification.Title = title;
        notification.Message = message;
        notification.Type = type;
        notification.IsRead = false;
        notification.RelatedVehicleId = relatedVehicleId;
        notification.RelatedTransferId = relatedTransferId;
        notification.CreationTime = DateTime.UtcNow;
        notification.IsDeleted = false;
        return notification;
    }

    public void MarkAsRead()
    {
        IsRead = true;
        LastModificationTime = DateTime.UtcNow;
    }
}
