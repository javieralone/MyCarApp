using MediatR;
using MyCarApp.Infrastructure.Data.DapperConfiguration;

namespace MyCarApp.Queries.Users.GetProfile;

public class GetUserProfileQueryHandler : IRequestHandler<GetUserProfileQuery, UserProfileResponse>
{
    private readonly IApplicationDapperConnection _db;

    public GetUserProfileQueryHandler(IApplicationDapperConnection db) => _db = db;

    public async Task<UserProfileResponse> Handle(GetUserProfileQuery request, CancellationToken cancellationToken)
    {
        const string sql = @"
            SELECT Id, Name, Email, UserType, PhoneNumber, PreferredLanguage, DarkMode
            FROM Users
            WHERE Id = @UserId AND IsDeleted = 0";

        UserRow? row = await _db.QueryFirstOrDefaultAsync<UserRow>(
            sql,
            new { request.UserId },
            cancellationToken);

        if (row is null)
            throw new KeyNotFoundException($"User {request.UserId} not found.");

        return new UserProfileResponse(
            Id: row.Id.ToString(),
            Name: row.Name,
            Email: row.Email,
            UserType: row.UserType,
            PhoneNumber: row.PhoneNumber,
            PreferredLanguage: row.PreferredLanguage,
            DarkMode: row.DarkMode);
    }

    private record UserRow(
        Guid Id,
        string Name,
        string Email,
        string UserType,
        string? PhoneNumber,
        string PreferredLanguage,
        bool DarkMode);
}
