using Microsoft.EntityFrameworkCore;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Infrastructure.Data.Persistence;

namespace MyCarApp.Infrastructure.Data.Repositories;

public class RefreshTokenRepository : IRefreshTokenRepository
{
    private readonly MyCarAppDbContext _dbContext;

    public RefreshTokenRepository(MyCarAppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<RefreshToken?> GetByTokenAsync(string token, CancellationToken ct)
    {
        return await _dbContext.RefreshTokens
            .FirstOrDefaultAsync(r => r.Token == token, ct);
    }

    public async Task AddAsync(RefreshToken refreshToken, CancellationToken ct)
    {
        await _dbContext.RefreshTokens.AddAsync(refreshToken, ct);
        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task RevokeAsync(RefreshToken refreshToken, CancellationToken ct)
    {
        refreshToken.IsRevoked = true;
        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task RevokeAllByUserAsync(Guid userId, CancellationToken ct)
    {
        await _dbContext.RefreshTokens
            .Where(r => r.UserId == userId && !r.IsRevoked)
            .ExecuteUpdateAsync(s => s.SetProperty(r => r.IsRevoked, true), ct);
    }
}
