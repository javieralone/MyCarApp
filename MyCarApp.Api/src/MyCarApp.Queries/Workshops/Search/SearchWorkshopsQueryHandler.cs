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
        string sql = @"
            SELECT Id, Name, Address, PhoneNumber, Latitude, Longitude, OpeningTime, ClosingTime, Rating
            FROM Workshops
            WHERE IsDeleted = 0
              AND (@Brand IS NULL OR SupportedBrands LIKE '%' + @Brand + '%')
              AND (@ServiceType IS NULL OR SupportedServices LIKE '%' + @ServiceType + '%')";

        IEnumerable<WorkshopRow> rows = await _db.QueryAsync<WorkshopRow>(
            sql,
            new
            {
                Brand = string.IsNullOrWhiteSpace(request.Request.Brand) ? null : request.Request.Brand,
                ServiceType = string.IsNullOrWhiteSpace(request.Request.ServiceType) ? null : request.Request.ServiceType
            },
            cancellationToken);

        TimeSpan utcNow = DateTime.UtcNow.TimeOfDay;

        const int maxResults = 50;
        double radiusKm = request.Request.RadiusKm > 0 ? request.Request.RadiusKm : 20;

        return rows
            .Select(row => new WorkshopResponse(
                Id: row.Id,
                Name: row.Name,
                Address: row.Address,
                Phone: row.PhoneNumber,
                Rating: row.Rating,
                DistanceKm: Math.Round(CalculateDistanceKm(
                    request.Request.UserLatitude, request.Request.UserLongitude,
                    row.Latitude, row.Longitude), 1),
                IsOpen: CalculateIsOpen(row.OpeningTime, row.ClosingTime, utcNow),
                Latitude: row.Latitude,
                Longitude: row.Longitude))
            .Where(w => w.DistanceKm <= radiusKm)
            .OrderByDescending(w => w.Rating)
            .Take(maxResults)
            .OrderBy(w => w.DistanceKm)
            .ToList();
    }

    private static double CalculateDistanceKm(double lat1, double lon1, double lat2, double lon2)
    {
        const double R = 6371;
        double dLat = ToRad(lat2 - lat1);
        double dLon = ToRad(lon2 - lon1);
        double a = Math.Sin(dLat / 2) * Math.Sin(dLat / 2)
                 + Math.Cos(ToRad(lat1)) * Math.Cos(ToRad(lat2))
                 * Math.Sin(dLon / 2) * Math.Sin(dLon / 2);
        return R * 2 * Math.Atan2(Math.Sqrt(a), Math.Sqrt(1 - a));
    }

    private static double ToRad(double deg) => deg * Math.PI / 180;

    private static bool CalculateIsOpen(TimeSpan? opening, TimeSpan? closing, TimeSpan utcNow)
    {
        if (opening is null || closing is null)
            return true;
        return utcNow >= opening && utcNow <= closing;
    }

    private record WorkshopRow(
        Guid Id, string Name, string Address, string PhoneNumber,
        double Latitude, double Longitude,
        TimeSpan? OpeningTime, TimeSpan? ClosingTime, double Rating);
}
