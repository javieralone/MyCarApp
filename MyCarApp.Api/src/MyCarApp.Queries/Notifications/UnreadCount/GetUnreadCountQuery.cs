using MediatR;

namespace MyCarApp.Queries.Notifications.UnreadCount;

public record GetUnreadCountQuery(Guid UserId) : IRequest<int>;
