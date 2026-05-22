using MediatR;

namespace MyCarApp.Commands.Notifications.MarkRead;

public record MarkNotificationReadCommand(Guid NotificationId, Guid UserId) : IRequest<bool>;
