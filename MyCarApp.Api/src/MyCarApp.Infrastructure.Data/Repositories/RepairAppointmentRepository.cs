using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Infrastructure.Data.Persistence;

namespace MyCarApp.Infrastructure.Data.Repositories;

public class RepairAppointmentRepository : IRepairAppointmentRepository
{
    private readonly MyCarAppDbContext _dbContext;

    public RepairAppointmentRepository(MyCarAppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task AddAsync(RepairAppointment appointment, CancellationToken ct)
    {
        _dbContext.RepairAppointments.Add(appointment);
        await _dbContext.SaveChangesAsync(ct);
    }
}
