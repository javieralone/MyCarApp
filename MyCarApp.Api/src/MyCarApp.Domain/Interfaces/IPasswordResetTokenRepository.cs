using MyCarApp.Domain.Entities;

namespace MyCarApp.Domain.Interfaces;

public interface IPasswordResetTokenRepository
{
    Task<PasswordResetToken?> GetByTokenAsync(string token, CancellationToken ct);
    Task AddAsync(PasswordResetToken token, CancellationToken ct);
    Task MarkAsUsedAsync(PasswordResetToken token, CancellationToken ct);
}
