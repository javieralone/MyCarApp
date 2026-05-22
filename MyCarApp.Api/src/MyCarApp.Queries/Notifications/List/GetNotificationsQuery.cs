using MediatR;

namespace MyCarApp.Queries.Notifications.List;

public record GetNotificationsQuery(Guid UserId) : IRequest<IEnumerable<NotificationResponse>>;
