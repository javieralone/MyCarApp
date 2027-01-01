using System.Globalization;
using MediatR;
using MyCarApp.Domain.Services;
using MyCarApp.Infrastructure.Data.DapperConfiguration;

namespace MyCarApp.Queries.Workshops.Appointments;

public class GetMyWorkshopAppointmentsQueryHandler
    : IRequestHandler<GetMyWorkshopAppointmentsQuery, IEnumerable<MyWorkshopAppointmentResponse>>
{
    private readonly IApplicationDapperConnection _db;

    public GetMyWorkshopAppointmentsQueryHandler(IApplicationDapperConnection db)
    {
        _db = db;
    }

    public async Task<IEnumerable<MyWorkshopAppointmentResponse>> Handle(
        GetMyWorkshopAppointmentsQuery request, CancellationToken cancellationToken)
    {
        const string workshopSql = @"
            SELECT TimeZoneId
            FROM Workshops
            WHERE OwnerUserId = @UserId AND IsDeleted = 0";
        WorkshopTimeZoneRow? workshop = await _db.QueryFirstOrDefaultAsync<WorkshopTimeZoneRow>(
            workshopSql,
            new { request.UserId },
            cancellationToken);
        if (workshop is null)
            return [];

        DateOnly today = WorkshopScheduleRules.GetLocalDate(DateTime.UtcNow, workshop.TimeZoneId);
        const string appointmentsSql = @"
            SELECT a.Id,
                   CONCAT(v.Brand, ' ', v.Model) AS VehicleName,
                   v.LicensePlate,
                   u.Name AS CustomerName,
                   a.AppointmentDate,
                   a.TimeSlot,
                   a.ServiceType,
                   a.Status,
                   a.Notes
            FROM RepairAppointments a
            INNER JOIN Workshops w ON w.Id = a.WorkshopId
            INNER JOIN Vehicles v ON v.Id = a.VehicleId
            INNER JOIN Users u ON u.Id = a.UserId
            WHERE w.OwnerUserId = @UserId
              AND w.IsDeleted = 0
              AND a.IsDeleted = 0
              AND a.AppointmentDate >= @Today
              AND a.Status NOT IN ('Cancelled', 'Rejected')
            ORDER BY a.AppointmentDate, a.TimeSlot";

        IEnumerable<AppointmentRow> rows = await _db.QueryAsync<AppointmentRow>(
            appointmentsSql,
            new { request.UserId, Today = today },
            cancellationToken);

        return rows.Select(row => new MyWorkshopAppointmentResponse(
            row.Id,
            row.VehicleName,
            row.LicensePlate,
            row.CustomerName,
            row.AppointmentDate.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            row.TimeSlot,
            row.ServiceType,
            row.Status,
            row.Notes)).ToList();
    }

    private record WorkshopTimeZoneRow(string? TimeZoneId);

    private record AppointmentRow(
        Guid Id,
        string VehicleName,
        string LicensePlate,
        string CustomerName,
        DateOnly AppointmentDate,
        string TimeSlot,
        string ServiceType,
        string Status,
        string? Notes);
}
