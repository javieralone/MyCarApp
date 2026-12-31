using Microsoft.EntityFrameworkCore;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Infrastructure.Data.Persistence;

namespace MyCarApp.Infrastructure.Data.Repositories;

public class VehicleRepository : IVehicleRepository
{
    private readonly MyCarAppDbContext _dbContext;

    public VehicleRepository(MyCarAppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<Vehicle?> GetByIdAsync(Guid id, Guid userId, CancellationToken ct)
    {
        return await _dbContext.Vehicles
            .FirstOrDefaultAsync(v => v.Id == id && v.UserId == userId && !v.IsDeleted, ct);
    }

    public async Task<Vehicle?> GetByLicensePlateAsync(string licensePlate, CancellationToken ct)
    {
        return await _dbContext.Vehicles
            .FirstOrDefaultAsync(v => v.LicensePlate == licensePlate && !v.IsDeleted, ct);
    }

    public async Task<IEnumerable<Vehicle>> GetAllByUserIdAsync(Guid userId, CancellationToken ct)
    {
        return await _dbContext.Vehicles
            .Where(v => v.UserId == userId && !v.IsDeleted)
            .ToListAsync(ct);
    }

    public async Task<bool> ExistsByLicensePlateForUserAsync(string licensePlate, Guid userId, CancellationToken ct)
    {
        return await _dbContext.Vehicles
            .AnyAsync(v => v.LicensePlate == licensePlate && v.UserId == userId && !v.IsDeleted, ct);
    }

    public async Task<bool> ExistsByLicensePlateForOtherVehicleAsync(string licensePlate, Guid userId, Guid excludeVehicleId, CancellationToken ct)
    {
        return await _dbContext.Vehicles
            .AnyAsync(v => v.LicensePlate == licensePlate && v.UserId == userId && v.Id != excludeVehicleId && !v.IsDeleted, ct);
    }

    public async Task AddAsync(Vehicle vehicle, CancellationToken ct)
    {
        _dbContext.Vehicles.Add(vehicle);
        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task UpdateAsync(Vehicle vehicle, CancellationToken ct)
    {
        _dbContext.Vehicles.Update(vehicle);
        await _dbContext.SaveChangesAsync(ct);
    }
}
