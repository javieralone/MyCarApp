using MediatR;
using MyCarApp.Domain.Services;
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
            SELECT Id, Name, Address, PhoneNumber, Latitude, Longitude,
                   OpeningTime, ClosingTime, OpeningDays, TimeZoneId, Rating
            FROM Workshops
            WHERE IsDeleted = 0
              AND (@VehicleType IS NULL OR VehicleType = @VehicleType)
              AND (@Brand IS NULL
                   OR NULLIF(LTRIM(RTRIM(SupportedBrands)), '') IS NULL
                   OR CHARINDEX(',' + @Brand + ',', ',' + SupportedBrands + ',') > 0)
              AND (@ServiceType IS NULL OR SupportedServices LIKE '%' + @ServiceType + '%')";

        IEnumerable<WorkshopRow> rows = await _db.QueryAsync<WorkshopRow>(
            sql,
            new
            {
                Brand = string.IsNullOrWhiteSpace(request.Request.Brand) ? null : request.Request.Brand,
                VehicleType = request.Request.VehicleType?.ToString(),
                ServiceType = string.IsNullOrWhiteSpace(request.Request.ServiceType) ? null : request.Request.ServiceType
            },
            cancellationToken);
        const string weeklySchedulesSql = @"
            SELECT WorkshopId, DayOfWeek, IsOpen, OpeningTime, ClosingTime
            FROM WorkshopWeeklySchedules
            WHERE IsDeleted = 0";
        IEnumerable<WeeklyScheduleRow> weeklyScheduleRows = await _db.QueryAsync<WeeklyScheduleRow>(
            weeklySchedulesSql, null, cancellationToken);
        Dictionary<Guid, Dictionary<DayOfWeek, WeeklyScheduleRow>> schedulesByWorkshop =
            weeklyScheduleRows
                .Where(row => Enum.TryParse(row.DayOfWeek, true, out DayOfWeek day)
                    && Enum.IsDefined(typeof(DayOfWeek), day))
                .GroupBy(row => row.WorkshopId)
                .ToDictionary(
                    group => group.Key,
                    group => group.ToDictionary(row => Enum.Parse<DayOfWeek>(row.DayOfWeek, true)));
        DateTime utcNow = DateTime.UtcNow;

        const int maxResults = 50;
        double radiusKm = request.Request.RadiusKm > 0 ? request.Request.RadiusKm : 20;

        return rows
            .Select(row =>
            {
                DateTime localNow = WorkshopScheduleRules.GetLocalDateTime(utcNow, row.TimeZoneId);
                bool isOpen;
                if (schedulesByWorkshop.TryGetValue(
                    row.Id, out Dictionary<DayOfWeek, WeeklyScheduleRow>? workshopSchedules))
                {
                    isOpen = workshopSchedules.TryGetValue(localNow.DayOfWeek, out WeeklyScheduleRow? todaySchedule)
                        && WorkshopScheduleRules.IsOpenAtLocalTime(
                            todaySchedule.IsOpen,
                            todaySchedule.OpeningTime,
                            todaySchedule.ClosingTime,
                            localNow);
                }
                else
                {
                    isOpen = WorkshopScheduleRules.IsOpenNow(
                        row.OpeningDays, row.OpeningTime, row.ClosingTime, row.TimeZoneId, utcNow);
                }

                return new WorkshopResponse(
                    Id: row.Id,
                    Name: row.Name,
                    Address: row.Address,
                    Phone: row.PhoneNumber,
                    Rating: row.Rating,
                    DistanceKm: Math.Round(CalculateDistanceKm(
                        request.Request.UserLatitude, request.Request.UserLongitude,
                        row.Latitude, row.Longitude), 1),
                    IsOpen: isOpen,
                    Latitude: row.Latitude,
                    Longitude: row.Longitude);
            })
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

    private record WorkshopRow(
        Guid Id, string Name, string Address, string PhoneNumber,
        double Latitude, double Longitude,
        TimeSpan? OpeningTime, TimeSpan? ClosingTime, string? OpeningDays, string? TimeZoneId, double Rating);

    private record WeeklyScheduleRow(
        Guid WorkshopId,
        string DayOfWeek,
        bool IsOpen,
        TimeSpan? OpeningTime,
        TimeSpan? ClosingTime);
}
