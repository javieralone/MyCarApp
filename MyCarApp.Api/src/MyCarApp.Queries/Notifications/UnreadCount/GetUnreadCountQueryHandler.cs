using MediatR;
using MyCarApp.Infrastructure.Data.DapperConfiguration;

namespace MyCarApp.Queries.Notifications.UnreadCount;

public class GetUnreadCountQueryHandler : IRequestHandler<GetUnreadCountQuery, int>
{
    private readonly IApplicationDapperConnection _db;

    public GetUnreadCountQueryHandler(IApplicationDapperConnection db) => _db = db;

    public async Task<int> Handle(GetUnreadCountQuery request, CancellationToken cancellationToken)
    {
        const string sql = @"
            SELECT COUNT(1) FROM Notifications
            WHERE UserId = @UserId AND IsRead = 0 AND IsDeleted = 0";

        return await _db.ExecuteScalarAsync(
            sql,
            new { UserId = request.UserId.ToString() },
            cancellationToken);
    }
}
