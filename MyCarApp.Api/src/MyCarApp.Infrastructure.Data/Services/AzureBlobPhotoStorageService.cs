using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;
using Microsoft.Extensions.Configuration;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Infrastructure.Data.Services;

public class AzureBlobPhotoStorageService : IPhotoStorageService
{
    private readonly BlobServiceClient _blobServiceClient;
    private readonly string _containerName;

    public AzureBlobPhotoStorageService(IConfiguration configuration)
    {
        string connectionString = configuration["PhotoStorage:AzureBlobStorage:ConnectionString"]
            ?? throw new InvalidOperationException("PhotoStorage:AzureBlobStorage:ConnectionString is not configured.");

        _containerName = configuration["PhotoStorage:AzureBlobStorage:ContainerName"]
            ?? throw new InvalidOperationException("PhotoStorage:AzureBlobStorage:ContainerName is not configured.");

        _blobServiceClient = new BlobServiceClient(connectionString);
    }

    public async Task<string> SaveAsync(Stream imageStream, string fileName, Guid vehicleId, CancellationToken ct)
    {
        BlobContainerClient containerClient = _blobServiceClient.GetBlobContainerClient(_containerName);
        await containerClient.CreateIfNotExistsAsync(PublicAccessType.Blob, cancellationToken: ct);

        string blobName = $"{vehicleId}/{fileName}";
        BlobClient blobClient = containerClient.GetBlobClient(blobName);

        await blobClient.UploadAsync(imageStream, overwrite: true, cancellationToken: ct);

        return blobClient.Uri.ToString();
    }

    public async Task DeleteAsync(string fileName, Guid vehicleId, CancellationToken ct)
    {
        BlobContainerClient containerClient = _blobServiceClient.GetBlobContainerClient(_containerName);
        string blobName = $"{vehicleId}/{fileName}";
        BlobClient blobClient = containerClient.GetBlobClient(blobName);

        await blobClient.DeleteIfExistsAsync(cancellationToken: ct);
    }
}
