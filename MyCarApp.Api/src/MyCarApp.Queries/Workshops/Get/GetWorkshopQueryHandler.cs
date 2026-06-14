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
            SELECT Id, Name, Address, PhoneNumber, Email, Latitude, Longitude,
                   Rating, OpeningTime, ClosingTime, SupportedServices, Features
            FROM Workshops
            WHERE Id = @WorkshopId AND IsDeleted = 0";

        WorkshopRow? row = await _db.QueryFirstOrDefaultAsync<WorkshopRow>(
            sql,
            new { request.WorkshopId },
            cancellationToken);

        if (row is null)
            throw new KeyNotFoundException($"Workshop {request.WorkshopId} not found.");

        TimeSpan utcNow = DateTime.UtcNow.TimeOfDay;
        bool isOpen = row.OpeningTime.HasValue && row.ClosingTime.HasValue
            ? utcNow >= row.OpeningTime.Value && utcNow <= row.ClosingTime.Value
            : true;

        string? openingTime = row.OpeningTime.HasValue
            ? $"{row.OpeningTime.Value.Hours:D2}:{row.OpeningTime.Value.Minutes:D2}"
            : null;

        string? closingTime = row.ClosingTime.HasValue
            ? $"{row.ClosingTime.Value.Hours:D2}:{row.ClosingTime.Value.Minutes:D2}"
            : null;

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
        TimeSpan? OpeningTime, TimeSpan? ClosingTime,
        string? SupportedServices, string? Features);
}
