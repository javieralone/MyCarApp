using MediatR;
using MyCarApp.Domain.Services;
using MyCarApp.Infrastructure.Data.DapperConfiguration;
using System.Globalization;

namespace MyCarApp.Queries.Workshops.Get;

public class GetWorkshopQueryHandler : IRequestHandler<GetWorkshopQuery, WorkshopDetailResponse>
{
    private readonly IApplicationDapperConnection _db;

    public GetWorkshopQueryHandler(IApplicationDapperConnection db) => _db = db;

    public async Task<WorkshopDetailResponse> Handle(GetWorkshopQuery request, CancellationToken cancellationToken)
    {
        const string sql = @"
            SELECT Id, Name, Address, PhoneNumber, Email, Latitude, Longitude,
                   Rating, OpeningTime, ClosingTime, OpeningDays, TimeZoneId, SupportedServices, Features
            FROM Workshops
            WHERE Id = @WorkshopId AND IsDeleted = 0";

        WorkshopRow? row = await _db.QueryFirstOrDefaultAsync<WorkshopRow>(
            sql,
            new { request.WorkshopId },
            cancellationToken);

        if (row is null)
            throw new KeyNotFoundException($"Workshop {request.WorkshopId} not found.");

        DateTime utcNow = DateTime.UtcNow;
        DateTime localNow = WorkshopScheduleRules.GetLocalDateTime(utcNow, row.TimeZoneId);
        const string scheduleSql = @"
            SELECT DayOfWeek, IsOpen, OpeningTime, ClosingTime
            FROM WorkshopWeeklySchedules
            WHERE WorkshopId = @WorkshopId AND IsDeleted = 0";
        IEnumerable<WeeklyScheduleRow> weeklySchedules = await _db.QueryAsync<WeeklyScheduleRow>(
            scheduleSql,
            new { WorkshopId = row.Id },
            cancellationToken);
        bool hasWeeklySchedule = weeklySchedules.Any();
        WeeklyScheduleRow? todaySchedule = weeklySchedules.FirstOrDefault(schedule =>
            Enum.TryParse(schedule.DayOfWeek, true, out DayOfWeek day)
            && day == localNow.DayOfWeek);

        bool isOpen = !hasWeeklySchedule
            ? WorkshopScheduleRules.IsOpenNow(
                row.OpeningDays, row.OpeningTime, row.ClosingTime, row.TimeZoneId, utcNow)
            : todaySchedule is not null && WorkshopScheduleRules.IsOpenAtLocalTime(
                todaySchedule.IsOpen, todaySchedule.OpeningTime, todaySchedule.ClosingTime, localNow);
        TimeSpan? openingTimeValue = hasWeeklySchedule ? todaySchedule?.OpeningTime : row.OpeningTime;
        TimeSpan? closingTimeValue = hasWeeklySchedule ? todaySchedule?.ClosingTime : row.ClosingTime;
        string? openingTime = openingTimeValue?.ToString(@"hh\:mm", CultureInfo.InvariantCulture);
        string? closingTime = closingTimeValue?.ToString(@"hh\:mm", CultureInfo.InvariantCulture);

        IEnumerable<string> services = string.IsNullOrWhiteSpace(row.SupportedServices)
            ? []
            : row.SupportedServices.Split(',', StringSplitOptions.RemoveEmptyEntries);

        IEnumerable<string> features = string.IsNullOrWhiteSpace(row.Features)
            ? []
            : row.Features.Split(',', StringSplitOptions.RemoveEmptyEntries);

        return new WorkshopDetailResponse(
            Id: row.Id,
            Name: row.Name,
            Address: row.Address,
            Phone: row.PhoneNumber,
            Email: row.Email,
            Rating: row.Rating,
            IsOpen: isOpen,
            OpeningTime: openingTime,
            ClosingTime: closingTime,
            SupportedServices: services,
            Features: features,
            Latitude: row.Latitude,
            Longitude: row.Longitude);
    }

    private record WorkshopRow(
        Guid Id, string Name, string Address, string PhoneNumber, string Email,
        double Latitude, double Longitude, double Rating,
        TimeSpan? OpeningTime, TimeSpan? ClosingTime, string? OpeningDays, string? TimeZoneId,
        string? SupportedServices, string? Features);

    private record WeeklyScheduleRow(
        string DayOfWeek,
        bool IsOpen,
        TimeSpan? OpeningTime,
        TimeSpan? ClosingTime);
}
