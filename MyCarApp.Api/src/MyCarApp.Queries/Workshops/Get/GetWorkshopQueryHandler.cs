using MediatR;
using MyCarApp.Infrastructure.Data.DapperConfiguration;

namespace MyCarApp.Queries.Workshops.Get;

public class GetWorkshopQueryHandler : IRequestHandler<GetWorkshopQuery, WorkshopDetailResponse>
{
    private readonly IApplicationDapperConnection _db;

    public GetWorkshopQueryHandler(IApplicationDapperConnection db) => _db = db;

    public async Task<WorkshopDetailResponse> Handle(GetWorkshopQuery request, CancellationToken cancellationToken)
    {
        const string sql = @"
            SELECT Id, Name, Address, PhoneNumber, Email, Latitude, Longitude
            FROM Workshops
            WHERE Id = @WorkshopId AND IsDeleted = 0";

        WorkshopRow? row = await _db.QueryFirstOrDefaultAsync<WorkshopRow>(
            sql,
            new { request.WorkshopId },
            cancellationToken);

        if (row is null)
            throw new KeyNotFoundException($"Workshop {request.WorkshopId} not found.");

        return new WorkshopDetailResponse(
            Id: row.Id,
            Name: row.Name,
            Address: row.Address,
            Phone: row.PhoneNumber,
            Email: row.Email,
            Rating: 4.5,
            Distance: "N/A",
            IsOpen: true,
            EstimatedWaitTime: "30 min",
            Latitude: row.Latitude,
            Longitude: row.Longitude);
    }

    private record WorkshopRow(Guid Id, string Name, string Address, string PhoneNumber, string Email, double Latitude, double Longitude);
}
