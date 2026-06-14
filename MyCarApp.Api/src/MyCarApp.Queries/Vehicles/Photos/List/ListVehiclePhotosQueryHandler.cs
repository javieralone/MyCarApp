using MediatR;
using MyCarApp.Infrastructure.Data.DapperConfiguration;
using MyCarApp.Queries.Vehicles.Photos;

namespace MyCarApp.Queries.Vehicles.Photos.List;

public class ListVehiclePhotosQueryHandler : IRequestHandler<ListVehiclePhotosQuery, IEnumerable<VehiclePhotoResponse>>
{
    private readonly IApplicationDapperConnection _db;

    public ListVehiclePhotosQueryHandler(IApplicationDapperConnection db) => _db = db;

    public async Task<IEnumerable<VehiclePhotoResponse>> Handle(
        ListVehiclePhotosQuery request, CancellationToken cancellationToken)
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

        const string photosSql = @"
            SELECT Id AS PhotoId, Url, IsDefault
            FROM VehiclePhotos
            WHERE VehicleId = @VehicleId AND IsDeleted = 0
            ORDER BY IsDefault DESC, CreationTime ASC";

        return await _db.QueryAsync<VehiclePhotoResponse>(
            photosSql,
            new { request.VehicleId },
            cancellationToken);
    }
}
