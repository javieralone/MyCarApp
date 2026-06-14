using MediatR;
using MyCarApp.Infrastructure.Data.DapperConfiguration;

namespace MyCarApp.Queries.Workshops.Availability;

public class GetWorkshopAvailabilityQueryHandler
    : IRequestHandler<GetWorkshopAvailabilityQuery, IEnumerable<WorkshopDayAvailability>>
{
    private readonly IApplicationDapperConnection _db;

    public GetWorkshopAvailabilityQueryHandler(IApplicationDapperConnection db) => _db = db;

    public async Task<IEnumerable<WorkshopDayAvailability>> Handle(
        GetWorkshopAvailabilityQuery request, CancellationToken cancellationToken)
    {
        const string sql = @"
            SELECT s.Date, s.TimeSlot
            FROM WorkshopAvailableSlots s
            WHERE s.WorkshopId = @WorkshopId
              AND s.IsDeleted = 0
              AND s.Date >= CAST(GETUTCDATE() AS DATE)
              AND s.Date <= CAST(DATEADD(day, 28, GETUTCDATE()) AS DATE)
              AND NOT EXISTS (
                SELECT 1 FROM RepairAppointments a
                WHERE a.WorkshopId = s.WorkshopId
                  AND CAST(a.AppointmentDate AS DATE) = s.Date
                  AND a.TimeSlot = s.TimeSlot
                  AND a.IsDeleted = 0
                  AND a.Status NOT IN ('Rejected', 'Cancelled')
              )
            ORDER BY s.Date, s.TimeSlot";

        IEnumerable<SlotRow> rows = await _db.QueryAsync<SlotRow>(
            sql,
            new { request.WorkshopId },
            cancellationToken);

        return rows
            .GroupBy(r => r.Date)
            .Select(g => new WorkshopDayAvailability(
                Date: g.Key.ToString("yyyy-MM-dd"),
                Slots: g.Select(r => r.TimeSlot)))
            .ToList();
    }

    private record SlotRow(DateOnly Date, string TimeSlot);
}
