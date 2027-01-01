using MediatR;
using MyCarApp.Infrastructure.Data.DapperConfiguration;

namespace MyCarApp.Queries.Workshops.Vehicles;

public class ListWorkshopVehicleHistoryQueryHandler
    : IRequestHandler<ListWorkshopVehicleHistoryQuery, IEnumerable<WorkshopRepairResponse>?>
{
    private readonly IApplicationDapperConnection _db;

    public ListWorkshopVehicleHistoryQueryHandler(IApplicationDapperConnection db) => _db = db;

    public async Task<IEnumerable<WorkshopRepairResponse>?> Handle(
        ListWorkshopVehicleHistoryQuery request,
        CancellationToken cancellationToken)
    {
        const string vehicleCheckSql = @"
            SELECT COUNT(1)
            FROM WorkshopVehicleEntries e
            INNER JOIN Workshops w ON w.Id = e.WorkshopId
            WHERE w.OwnerUserId = @UserId
              AND w.IsDeleted = 0
              AND e.VehicleId = @VehicleId
              AND e.IsDeleted = 0";
        int entryCount = await _db.ExecuteScalarAsync(
            vehicleCheckSql,
            new { UserId = request.UserId.ToString(), request.VehicleId },
            cancellationToken);
        if (entryCount == 0)
            return null;

        const string sql = @"
            SELECT r.Id,
                   r.Title,
                   r.RepairDate,
                   r.Description,
                   r.Cost,
                   r.Notes,
                   r.InvoiceImageUrl
            FROM Repairs r
            INNER JOIN WorkshopVehicleEntries e ON e.VehicleId = r.VehicleId
            INNER JOIN Workshops w ON w.Id = e.WorkshopId
            WHERE w.OwnerUserId = @UserId
              AND w.IsDeleted = 0
              AND e.VehicleId = @VehicleId
              AND e.IsDeleted = 0
              AND r.IsDeleted = 0
              AND r.IsDraft = 0
            ORDER BY r.RepairDate DESC";

        return await _db.QueryAsync<WorkshopRepairResponse>(
            sql,
            new { UserId = request.UserId.ToString(), request.VehicleId },
            cancellationToken);
    }
}
