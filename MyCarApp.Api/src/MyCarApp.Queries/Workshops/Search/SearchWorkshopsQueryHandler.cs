using MediatR;
using MyCarApp.Infrastructure.Data.DapperConfiguration;

namespace MyCarApp.Queries.Workshops.Search;

public class SearchWorkshopsQueryHandler : IRequestHandler<SearchWorkshopsQuery, IEnumerable<WorkshopResponse>>
{
    private readonly IApplicationDapperConnection _db;

    public SearchWorkshopsQueryHandler(IApplicationDapperConnection db) => _db = db;

    public async Task<IEnumerable<WorkshopResponse>> Handle(
        SearchWorkshopsQuery request, CancellationToken cancellationToken)
    {
        const string sql = @"
            SELECT Id, Name, Address, PhoneNumber, Latitude, Longitude
            FROM Workshops
            WHERE IsDeleted = 0";

        IEnumerable<WorkshopRow> rows = await _db.QueryAsync<WorkshopRow>(sql, null, cancellationToken);

        return rows.Select(row => new WorkshopResponse(
            Id: row.Id,
            Name: row.Name,
            Address: row.Address,
            Phone: row.PhoneNumber,
            Rating: 4.5,
            Distance: "N/A",
            IsOpen: true,
            EstimatedWaitTime: "30 min",
            Latitude: row.Latitude,
            Longitude: row.Longitude));
    }

    private record WorkshopRow(Guid Id, string Name, string Address, string PhoneNumber, double Latitude, double Longitude);
}
