using Microsoft.EntityFrameworkCore;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Infrastructure.Data.Persistence;

namespace MyCarApp.Infrastructure.Data.Repositories;

public class VehicleRemindersRepository : IVehicleRemindersRepository
{
    private readonly MyCarAppDbContext _dbContext;

    public VehicleRemindersRepository(MyCarAppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<VehicleReminder?> GetByVehicleIdAsync(Guid vehicleId, CancellationToken ct)
    {
        return await _dbContext.VehicleReminders
            .FirstOrDefaultAsync(r => r.VehicleId == vehicleId && !r.IsDeleted, ct);
    }

    public async Task UpsertAsync(VehicleReminder reminder, CancellationToken ct)
    {
        VehicleReminder? existing = await _dbContext.VehicleReminders
            .FirstOrDefaultAsync(r => r.VehicleId == reminder.VehicleId && !r.IsDeleted, ct);

        if (existing is null)
        {
            _dbContext.VehicleReminders.Add(reminder);
        }
        else
        {
            existing.Update(reminder.OilServiceInterval, reminder.VehicleInspectionInterval,
                reminder.UpdateMileageIntervalReminder);
        }

        await _dbContext.SaveChangesAsync(ct);
    }
}
