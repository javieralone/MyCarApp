using MediatR;
using MyCarApp.Infrastructure.Data.DapperConfiguration;

namespace MyCarApp.Queries.VehicleDetails.Get;

public class GetVehicleDetailsQueryHandler : IRequestHandler<GetVehicleDetailsQuery, VehicleDetailsResponse?>
{
    private readonly IApplicationDapperConnection _db;

    public GetVehicleDetailsQueryHandler(IApplicationDapperConnection db) => _db = db;

    public async Task<VehicleDetailsResponse?> Handle(GetVehicleDetailsQuery request, CancellationToken cancellationToken)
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

        const string detailsSql = @"
            SELECT Id, VehicleId, ChasisNumber, EngineNumber, OilType, OilSAE, AirPressure, FuelType, TransmissionType, AcRefrigerantCode
            FROM VehicleDetails
            WHERE VehicleId = @VehicleId AND IsDeleted = 0";

        return await _db.QueryFirstOrDefaultAsync<VehicleDetailsResponse>(
            detailsSql,
            new { request.VehicleId },
            cancellationToken);
    }
}
