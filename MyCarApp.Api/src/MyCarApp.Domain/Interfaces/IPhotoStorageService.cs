namespace MyCarApp.Domain.Interfaces;

public interface IPhotoStorageService
{
    Task<string> SaveAsync(Stream imageStream, string fileName, Guid vehicleId, CancellationToken ct);
    Task DeleteAsync(string fileName, Guid vehicleId, CancellationToken ct);
}
