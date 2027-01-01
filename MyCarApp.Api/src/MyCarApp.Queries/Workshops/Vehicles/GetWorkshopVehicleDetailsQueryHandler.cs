using MediatR;
using MyCarApp.Infrastructure.Data.DapperConfiguration;

namespace MyCarApp.Queries.Workshops.Vehicles;

public class GetWorkshopVehicleDetailsQueryHandler
    : IRequestHandler<GetWorkshopVehicleDetailsQuery, WorkshopVehicleDetailsResponse?>
{
    private readonly IApplicationDapperConnection _db;

    public GetWorkshopVehicleDetailsQueryHandler(IApplicationDapperConnection db) => _db = db;

    public Task<WorkshopVehicleDetailsResponse?> Handle(
        GetWorkshopVehicleDetailsQuery request, CancellationToken cancellationToken)
    {
        const string sql = @"
            SELECT v.Id,
                   v.Brand,
                   v.Model,
                   v.Year,
                   v.Mileage,
                   v.LicensePlate,
                   v.Photo,
                   v.Type AS VehicleType,
                   e.Status,
                   u.Name AS OwnerName,
                   u.PhoneNumber AS OwnerPhone,
                   d.ChasisNumber,
                   d.EngineNumber,
                   d.OilType,
                   d.OilSAE,
                   d.AirPressure,
                   d.FuelType,
                   d.TransmissionType,
                   d.AcRefrigerantCode
            FROM WorkshopVehicleEntries e
            INNER JOIN Workshops w ON w.Id = e.WorkshopId
            INNER JOIN Vehicles v ON v.Id = e.VehicleId
            INNER JOIN Users u ON CONVERT(nvarchar(36), u.Id) = CONVERT(nvarchar(36), v.UserId)
            LEFT JOIN VehicleDetails d ON d.VehicleId = v.Id AND d.IsDeleted = 0
            WHERE w.OwnerUserId = @UserId
              AND w.IsDeleted = 0
              AND e.VehicleId = @VehicleId
              AND e.IsDeleted = 0";

        return _db.QueryFirstOrDefaultAsync<WorkshopVehicleDetailsResponse>(
            sql,
            new { request.UserId, request.VehicleId },
            cancellationToken);
    }
}
