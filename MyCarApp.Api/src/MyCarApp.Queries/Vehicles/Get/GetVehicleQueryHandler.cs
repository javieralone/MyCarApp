using MediatR;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Infrastructure.Data.DapperConfiguration;

namespace MyCarApp.Queries.Vehicles.Get;

public class GetVehicleQueryHandler : IRequestHandler<GetVehicleQuery, VehicleResponse>
{
    private readonly IApplicationDapperConnection _db;

    public GetVehicleQueryHandler(IApplicationDapperConnection db) => _db = db;

    public async Task<VehicleResponse> Handle(GetVehicleQuery request, CancellationToken cancellationToken)
    {
        const string sql = @"
            SELECT
                v.Id, v.Brand, v.Model, v.Year, v.Mileage, v.Alias, v.LicensePlate, v.Photo, v.Status, v.Type,
                (SELECT TOP 1 t.Id FROM Transfers t WHERE t.VehicleId = v.Id AND t.Status = 'Pending' AND t.IsDeleted = 0) AS PendingTransferId,
                (SELECT MAX(r.RepairDate) FROM Repairs r WHERE r.VehicleId = v.Id AND r.IsDeleted = 0) AS LastRepairDate
            FROM Vehicles v
            WHERE v.Id = @Id AND v.UserId = @UserId AND v.IsDeleted = 0";

        VehicleRow? row = await _db.QueryFirstOrDefaultAsync<VehicleRow>(
            sql,
            new { request.Id, UserId = request.UserId.ToString() },
            cancellationToken);

        if (row is null)
            throw new KeyNotFoundException($"Vehicle {request.Id} not found.");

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
            Type: ((VehicleType)row.Type).ToString(),
            NextAppointment: null,
            PendingTransferId: row.PendingTransferId);
    }

    private record VehicleRow(
        Guid Id, string Brand, string Model, int Year, int Mileage,
        string? Alias, string LicensePlate, string? Photo, string Status, int Type,
        Guid? PendingTransferId, DateTime? LastRepairDate);
}
