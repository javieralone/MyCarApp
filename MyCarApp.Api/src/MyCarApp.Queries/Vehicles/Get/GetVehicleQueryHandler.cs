using MediatR;
using MyCarApp.Infrastructure.Data.DapperConfiguration;

namespace MyCarApp.Queries.Vehicles.Get;

public class GetVehicleQueryHandler : IRequestHandler<GetVehicleQuery, VehicleResponse>
{
    private readonly IApplicationDapperConnection _db;

    public GetVehicleQueryHandler(IApplicationDapperConnection db) => _db = db;

    private static readonly string[] ActiveRepairStatuses =
        ["CheckedIn", "InRepair", "RepairCompleted", "PartsOrdered", "PartsReceived", "ReadyForPickup"];

    public async Task<VehicleResponse> Handle(GetVehicleQuery request, CancellationToken cancellationToken)
    {
        string activeStatusList = string.Join(",", ActiveRepairStatuses.Select(s => $"'{s}'"));

        string sql = $@"
            SELECT
                v.Id, v.Brand, v.Model, v.Year, v.Mileage, v.Alias, v.LicensePlate, v.Photo, v.Status, v.Type,
                (SELECT TOP 1 t.Id FROM Transfers t WHERE t.VehicleId = v.Id AND t.Status = 'Pending' AND t.IsDeleted = 0) AS PendingTransferId,
                CAST(CASE WHEN EXISTS (
                    SELECT 1
                    FROM RepairAppointments activeAppointment
                    WHERE activeAppointment.VehicleId = v.Id
                      AND activeAppointment.UserId = v.UserId
                      AND activeAppointment.IsDeleted = 0
                      AND activeAppointment.Status IN ('Scheduled', 'CheckedIn', 'InRepair', 'RepairCompleted',
                                                       'PartsOrdered', 'PartsReceived', 'ReadyForPickup')
                ) THEN 1 ELSE 0 END AS bit) AS HasActiveAppointment,
                (SELECT MAX(r.RepairDate) FROM Repairs r WHERE r.VehicleId = v.Id AND r.IsDeleted = 0 AND r.IsDraft = 0) AS LastRepairDate,
                ra.Status AS RepairStatus,
                ra.EstimatedCompletionDate,
                w.Name AS WorkshopName,
                w.Address AS WorkshopAddress,
                w.PhoneNumber AS WorkshopPhone
            FROM Vehicles v
            LEFT JOIN RepairAppointments ra
                ON ra.VehicleId = v.Id AND ra.Status IN ({activeStatusList}) AND ra.IsDeleted = 0
            LEFT JOIN Workshops w
                ON w.Id = ra.WorkshopId AND w.IsDeleted = 0
            WHERE v.Id = @Id AND v.UserId = @UserId AND v.IsDeleted = 0";

        VehicleRow? row = await _db.QueryFirstOrDefaultAsync<VehicleRow>(
            sql,
            new { request.Id, UserId = request.UserId.ToString() },
            cancellationToken);

        if (row is null)
            throw new KeyNotFoundException($"Vehicle {request.Id} not found.");

        ActiveRepairInfo? activeRepair = row.RepairStatus is not null
            ? new ActiveRepairInfo(
                WorkshopName: row.WorkshopName!,
                WorkshopAddress: row.WorkshopAddress!,
                WorkshopPhone: row.WorkshopPhone!,
                Status: row.RepairStatus,
                EstimatedCompletionDate: row.EstimatedCompletionDate)
            : null;

        return new VehicleResponse(
            Guid: row.Id,
            Brand: row.Brand,
            Model: row.Model,
            Year: row.Year,
            Mileage: row.Mileage,
            Alias: row.Alias,
            LastUpdate: row.LastRepairDate?.ToString("o"),
            LicensePlate: row.LicensePlate,
            Photo: row.Photo,
            Status: row.Status,
            Type: row.Type,
            NextAppointment: null,
            PendingTransferId: row.PendingTransferId,
            ActiveRepair: activeRepair,
            HasActiveAppointment: row.HasActiveAppointment);
    }

    private record VehicleRow(
        Guid Id, string Brand, string Model, int Year, int Mileage,
        string? Alias, string LicensePlate, string? Photo, string Status, string Type,
        Guid? PendingTransferId, bool HasActiveAppointment, DateTime? LastRepairDate,
        string? RepairStatus, DateTime? EstimatedCompletionDate,
        string? WorkshopName, string? WorkshopAddress, string? WorkshopPhone);
}
