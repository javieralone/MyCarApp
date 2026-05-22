using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Queries.Notifications.List;

public class GetNotificationsQueryHandler : IRequestHandler<GetNotificationsQuery, IEnumerable<NotificationResponse>>
{
    private readonly INotificationRepository _notificationRepository;

    public GetNotificationsQueryHandler(INotificationRepository notificationRepository)
    {
        _notificationRepository = notificationRepository;
    }

    public async Task<IEnumerable<NotificationResponse>> Handle(
        GetNotificationsQuery request, CancellationToken cancellationToken)
    {
        IEnumerable<Notification> notifications = await _notificationRepository
            .GetByUserIdAsync(request.UserId, cancellationToken);

        return notifications.Select(n => new NotificationResponse(
            Id: n.Id,
            Title: n.Title,
            Message: n.Message,
            Type: n.Type,
            IsRead: n.IsRead,
            RelatedVehicleId: n.RelatedVehicleId,
            RelatedTransferId: n.RelatedTransferId,
            CreatedAt: n.CreationTime));
    }
}
