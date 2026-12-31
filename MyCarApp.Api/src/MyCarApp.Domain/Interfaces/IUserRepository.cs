using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Domain.Interfaces;

public interface IUserRepository
{
    Task<User?> GetByIdAsync(Guid userId, CancellationToken ct);
    Task<User?> GetByEmailAndTypeAsync(string email, UserType userType, CancellationToken ct);
    Task AddAsync(User user, CancellationToken ct);
    Task UpdateAsync(User user, CancellationToken ct);
}
