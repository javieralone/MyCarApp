using MediatR;

namespace MyCarApp.Commands.Notifications.MarkAllRead;

public record MarkAllNotificationsReadCommand(Guid UserId) : IRequest<bool>;
