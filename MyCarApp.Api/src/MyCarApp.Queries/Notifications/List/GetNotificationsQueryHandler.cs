using MediatR;
using MyCarApp.Infrastructure.Data.DapperConfiguration;

namespace MyCarApp.Queries.Notifications.List;

public class GetNotificationsQueryHandler : IRequestHandler<GetNotificationsQuery, IEnumerable<NotificationResponse>>
{
    private readonly IApplicationDapperConnection _db;

    public GetNotificationsQueryHandler(IApplicationDapperConnection db) => _db = db;

    public async Task<IEnumerable<NotificationResponse>> Handle(
        GetNotificationsQuery request, CancellationToken cancellationToken)
    {
        const string sql = @"
            SELECT Id, Title, Message, Type, IsRead, RelatedVehicleId, RelatedTransferId, CreationTime AS CreatedAt
            FROM Notifications
            WHERE UserId = @UserId AND IsDeleted = 0
            ORDER BY CreationTime DESC";

        return await _db.QueryAsync<NotificationResponse>(
            sql,
            new { UserId = request.UserId.ToString() },
            cancellationToken);
    }
}
