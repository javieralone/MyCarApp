namespace MyCarApp.Queries.Notifications.List;

public record NotificationResponse(
    Guid Id,
    string Title,
    string Message,
    string Type,
    bool IsRead,
    Guid? RelatedVehicleId,
    Guid? RelatedTransferId,
    DateTime? CreatedAt
);
