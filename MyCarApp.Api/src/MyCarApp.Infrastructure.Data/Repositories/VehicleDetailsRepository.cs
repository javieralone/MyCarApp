using Microsoft.EntityFrameworkCore;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Infrastructure.Data.Persistence;
using VehicleDetailsEntity = MyCarApp.Domain.Entities.VehicleDetails;

namespace MyCarApp.Infrastructure.Data.Repositories;

public class VehicleDetailsRepository : IVehicleDetailsRepository
{
    private readonly MyCarAppDbContext _dbContext;

    public VehicleDetailsRepository(MyCarAppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<VehicleDetailsEntity?> GetByVehicleIdAsync(Guid vehicleId, CancellationToken ct)
    {
        return await _dbContext.VehicleDetails
            .FirstOrDefaultAsync(v => v.VehicleId == vehicleId && !v.IsDeleted, ct);
    }

    public async Task UpsertAsync(VehicleDetailsEntity details, CancellationToken ct)
    {
        VehicleDetailsEntity? existing = await _dbContext.VehicleDetails
            .FirstOrDefaultAsync(v => v.VehicleId == details.VehicleId && !v.IsDeleted, ct);

        if (existing is null)
        {
            _dbContext.VehicleDetails.Add(details);
        }
        else
        {
            existing.Update(details.ChasisNumber, details.EngineNumber, details.OilType,
                details.OilSAE, details.AirPressure, details.FuelType, details.TransmissionType, details.AcRefrigerantCode);
        }

        await _dbContext.SaveChangesAsync(ct);
    }
}
