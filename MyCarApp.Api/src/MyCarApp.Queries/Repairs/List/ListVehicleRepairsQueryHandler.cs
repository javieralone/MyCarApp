using MediatR;
using MyCarApp.Infrastructure.Data.DapperConfiguration;

namespace MyCarApp.Queries.Repairs.List;

public class ListVehicleRepairsQueryHandler : IRequestHandler<ListVehicleRepairsQuery, IEnumerable<RepairSummaryResponse>>
{
    private readonly IApplicationDapperConnection _db;

    public ListVehicleRepairsQueryHandler(IApplicationDapperConnection db) => _db = db;

    public async Task<IEnumerable<RepairSummaryResponse>> Handle(
        ListVehicleRepairsQuery request, CancellationToken cancellationToken)
    {
        const string vehicleCheckSql = @"
            SELECT COUNT(1) FROM Vehicles
            WHERE Id = @VehicleId AND UserId = @UserId AND IsDeleted = 0";

        int vehicleCount = await _db.ExecuteScalarAsync(
            vehicleCheckSql,
            new { request.VehicleId, UserId = request.UserId.ToString() },
            cancellationToken);

        if (vehicleCount == 0)
            throw new KeyNotFoundException($"Vehicle {request.VehicleId} not found.");

        const string repairsSql = @"
            SELECT Id, Title, WorkshopName, RepairDate, Mileage
            FROM Repairs
            WHERE VehicleId = @VehicleId AND IsDeleted = 0 AND IsDraft = 0
            ORDER BY RepairDate DESC";

        return await _db.QueryAsync<RepairSummaryResponse>(
            repairsSql,
            new { request.VehicleId },
            cancellationToken);
    }
}
