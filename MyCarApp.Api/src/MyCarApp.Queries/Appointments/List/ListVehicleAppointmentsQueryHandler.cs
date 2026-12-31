using MediatR;
using MyCarApp.Infrastructure.Data.DapperConfiguration;

namespace MyCarApp.Queries.Appointments.List;

public class ListVehicleAppointmentsQueryHandler
    : IRequestHandler<ListVehicleAppointmentsQuery, IEnumerable<VehicleAppointmentResponse>>
{
    private readonly IApplicationDapperConnection _db;

    public ListVehicleAppointmentsQueryHandler(IApplicationDapperConnection db) => _db = db;

    public async Task<IEnumerable<VehicleAppointmentResponse>> Handle(
        ListVehicleAppointmentsQuery request, CancellationToken cancellationToken)
    {
        const string sql = @"
            SELECT a.Id, a.WorkshopId, COALESCE(w.Name, '') AS WorkshopName,
                   a.AppointmentDate, a.TimeSlot, a.ServiceType, a.Status,
                   a.Notes, a.EstimatedCompletionDate
            FROM RepairAppointments a
            LEFT JOIN Workshops w ON w.Id = a.WorkshopId AND w.IsDeleted = 0
            WHERE a.VehicleId = @VehicleId
              AND a.UserId = @UserId
              AND a.IsDeleted = 0
            ORDER BY a.AppointmentDate DESC, a.TimeSlot DESC";

        return await _db.QueryAsync<VehicleAppointmentResponse>(
            sql,
            new { request.VehicleId, UserId = request.UserId.ToString() },
            cancellationToken);
    }
}
