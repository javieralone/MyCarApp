using MyCarApp.Domain.Entities;

namespace MyCarApp.Domain.Interfaces;

public interface IRefreshTokenRepository
{
    Task<RefreshToken?> GetByTokenAsync(string token, CancellationToken ct);
    Task AddAsync(RefreshToken refreshToken, CancellationToken ct);
    Task RevokeAsync(RefreshToken refreshToken, CancellationToken ct);
    Task RevokeAllByUserAsync(Guid userId, CancellationToken ct);
}
