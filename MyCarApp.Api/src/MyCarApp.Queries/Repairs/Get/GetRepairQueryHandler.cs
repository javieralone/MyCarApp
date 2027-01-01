using MediatR;
using MyCarApp.Infrastructure.Data.DapperConfiguration;
using MyCarApp.Queries.Repairs.List;

namespace MyCarApp.Queries.Repairs.Get;

public class GetRepairQueryHandler : IRequestHandler<GetRepairQuery, RepairResponse>
{
    private readonly IApplicationDapperConnection _db;

    public GetRepairQueryHandler(IApplicationDapperConnection db) => _db = db;

    public async Task<RepairResponse> Handle(GetRepairQuery request, CancellationToken cancellationToken)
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

        const string repairSql = @"
            SELECT Id, VehicleId, WorkshopId, WorkshopName, Title, RepairDate, Description, Cost, Notes
            FROM Repairs
            WHERE Id = @RepairId AND VehicleId = @VehicleId AND IsDeleted = 0 AND IsDraft = 0";

        RepairResponse? repair = await _db.QueryFirstOrDefaultAsync<RepairResponse>(
            repairSql,
            new { request.RepairId, request.VehicleId },
            cancellationToken);

        if (repair is null)
            throw new KeyNotFoundException($"Repair {request.RepairId} not found.");

        return repair;
    }
}
