using Microsoft.Extensions.Configuration;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Infrastructure.Data.Services;

public class LocalPhotoStorageService : IPhotoStorageService
{
    private readonly string _basePath;
    private readonly string _baseUrl;

    public LocalPhotoStorageService(IConfiguration configuration)
    {
        _basePath = configuration["PhotoStorage:LocalPath"]
            ?? Path.Combine(AppContext.BaseDirectory, "wwwroot", "photos");
        _baseUrl = configuration["PhotoStorage:BaseUrl"] ?? string.Empty;
    }

    public async Task<string> SaveAsync(Stream imageStream, string fileName, Guid vehicleId, CancellationToken ct)
    {
        string vehicleFolder = Path.Combine(_basePath, vehicleId.ToString());
        Directory.CreateDirectory(vehicleFolder);

        string filePath = Path.Combine(vehicleFolder, fileName);

        using FileStream fileStream = new(filePath, FileMode.Create, FileAccess.Write);
        await imageStream.CopyToAsync(fileStream, ct);

        return $"{_baseUrl}/photos/{vehicleId}/{fileName}";
    }

    public Task DeleteAsync(string fileName, Guid vehicleId, CancellationToken ct)
    {
        string filePath = Path.Combine(_basePath, vehicleId.ToString(), fileName);

        if (File.Exists(filePath))
        {
            File.Delete(filePath);
        }

        return Task.CompletedTask;
    }
}
