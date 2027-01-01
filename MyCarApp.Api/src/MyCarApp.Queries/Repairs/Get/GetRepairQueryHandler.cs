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
            SELECT r.Id, r.VehicleId, r.WorkshopId, r.WorkshopName,
                   COALESCE(w.PhoneNumber, '') AS WorkshopPhone,
                   COALESCE(w.Address, '') AS WorkshopAddress,
                   r.Title, r.RepairDate, r.Description, r.Mileage, r.Cost, r.Notes
            FROM Repairs r
            LEFT JOIN Workshops w ON w.Id = r.WorkshopId AND w.IsDeleted = 0
            WHERE r.Id = @RepairId AND r.VehicleId = @VehicleId AND r.IsDeleted = 0 AND r.IsDraft = 0";

        RepairResponse? repair = await _db.QueryFirstOrDefaultAsync<RepairResponse>(
            repairSql,
            new { request.RepairId, request.VehicleId },
            cancellationToken);

        if (repair is null)
            throw new KeyNotFoundException($"Repair {request.RepairId} not found.");

        return repair;
    }
}
