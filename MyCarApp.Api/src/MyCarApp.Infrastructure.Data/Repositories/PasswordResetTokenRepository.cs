using Microsoft.EntityFrameworkCore;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Infrastructure.Data.Persistence;

namespace MyCarApp.Infrastructure.Data.Repositories;

public class PasswordResetTokenRepository : IPasswordResetTokenRepository
{
    private readonly MyCarAppDbContext _dbContext;

    public PasswordResetTokenRepository(MyCarAppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<PasswordResetToken?> GetByTokenAsync(string token, CancellationToken ct)
    {
        return await _dbContext.PasswordResetTokens
            .FirstOrDefaultAsync(p => p.Token == token, ct);
    }

    public async Task AddAsync(PasswordResetToken token, CancellationToken ct)
    {
        await _dbContext.PasswordResetTokens.AddAsync(token, ct);
        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task MarkAsUsedAsync(PasswordResetToken token, CancellationToken ct)
    {
        token.IsUsed = true;
        await _dbContext.SaveChangesAsync(ct);
    }
}
