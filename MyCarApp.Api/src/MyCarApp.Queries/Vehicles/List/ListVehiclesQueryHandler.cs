using MediatR;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Infrastructure.Data.DapperConfiguration;

namespace MyCarApp.Queries.Vehicles.List;

public class ListVehiclesQueryHandler : IRequestHandler<ListVehiclesQuery, IEnumerable<VehicleResponse>>
{
    private readonly IApplicationDapperConnection _db;

    public ListVehiclesQueryHandler(IApplicationDapperConnection db) => _db = db;

    public async Task<IEnumerable<VehicleResponse>> Handle(ListVehiclesQuery request, CancellationToken cancellationToken)
    {
        const string sql = @"
            SELECT
                v.Id, v.Brand, v.Model, v.Year, v.Mileage, v.Alias, v.LicensePlate, v.Photo, v.Status, v.Type,
                (SELECT TOP 1 t.Id FROM Transfers t WHERE t.VehicleId = v.Id AND t.Status = 'Pending' AND t.IsDeleted = 0) AS PendingTransferId
            FROM Vehicles v
            WHERE v.UserId = @UserId AND v.IsDeleted = 0";

        IEnumerable<VehicleRow> rows = await _db.QueryAsync<VehicleRow>(
            sql,
            new { UserId = request.UserId.ToString() },
            cancellationToken);

        return rows.Select(row => new VehicleResponse(
            Guid: row.Id,
            Brand: row.Brand,
            Model: row.Model,
            Year: row.Year,
            Mileage: row.Mileage,
            Alias: row.Alias,
            LastUpdate: null,
            LicensePlate: row.LicensePlate,
            Photo: row.Photo,
            Status: row.Status,
            Type: ((VehicleType)row.Type).ToString(),
            NextAppointment: null,
            PendingTransferId: row.PendingTransferId,
            ActiveRepair: null));
    }

    private record VehicleRow(
        Guid Id, string Brand, string Model, int Year, int Mileage,
        string? Alias, string LicensePlate, string? Photo, string Status, int Type,
        Guid? PendingTransferId);
}
