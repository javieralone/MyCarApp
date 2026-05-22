using MyCarApp.Domain.Entities.Abstractions;

namespace MyCarApp.Domain.Entities;

public class VehiclePhoto : EntityBase
{
    public Guid VehicleId { get; private set; }
    public Guid UserId { get; private set; } = Guid.Empty;
    public string FileName { get; private set; } = string.Empty;
    public string Url { get; private set; } = string.Empty;
    public bool IsDefault { get; private set; }

    private VehiclePhoto() { }

    public static VehiclePhoto Create(Guid vehicleId, Guid userId, string fileName, string url, bool isDefault)
    {
        VehiclePhoto photo = new();
        photo.Id = Guid.NewGuid();
        photo.VehicleId = vehicleId;
        photo.UserId = userId;
        photo.FileName = fileName;
        photo.Url = url;
        photo.IsDefault = isDefault;
        photo.CreationTime = DateTime.UtcNow;
        photo.IsDeleted = false;
        return photo;
    }

    public void SetAsDefault()
    {
        IsDefault = true;
        LastModificationTime = DateTime.UtcNow;
    }

    public void UnsetDefault()
    {
        IsDefault = false;
        LastModificationTime = DateTime.UtcNow;
    }
}
