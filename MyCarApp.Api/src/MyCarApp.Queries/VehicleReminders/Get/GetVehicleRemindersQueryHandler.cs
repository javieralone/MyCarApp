using MediatR;
using MyCarApp.Infrastructure.Data.DapperConfiguration;

namespace MyCarApp.Queries.VehicleReminders.Get;

public class GetVehicleRemindersQueryHandler : IRequestHandler<GetVehicleRemindersQuery, VehicleRemindersResponse?>
{
    private readonly IApplicationDapperConnection _db;

    public GetVehicleRemindersQueryHandler(IApplicationDapperConnection db) => _db = db;

    public async Task<VehicleRemindersResponse?> Handle(GetVehicleRemindersQuery request, CancellationToken cancellationToken)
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

        const string remindersSql = @"
            SELECT Id, VehicleId, OilServiceInterval, VehicleInspectionInterval, UpdateMileageIntervalReminder
            FROM VehicleReminders
            WHERE VehicleId = @VehicleId AND IsDeleted = 0";

        return await _db.QueryFirstOrDefaultAsync<VehicleRemindersResponse>(
            remindersSql,
            new { request.VehicleId },
            cancellationToken);
    }
}
