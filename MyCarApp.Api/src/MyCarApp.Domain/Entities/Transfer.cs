using MyCarApp.Domain.Entities.Abstractions;

namespace MyCarApp.Domain.Entities;

public class Transfer : EntityBase
{
    public Guid VehicleId { get; private set; }
    public Guid FromUserId { get; private set; }  
    public Guid ToUserId { get; private set; }  
    public string LicensePlate { get; private set; } = string.Empty;
    public string Status { get; private set; } = TransferStatus.Pending;

    private Transfer() { }

    public static Transfer Create(Guid vehicleId, Guid fromUserId, Guid toUserId, string licensePlate)
    {
        Transfer transfer = new();
        transfer.Id = Guid.NewGuid();
        transfer.VehicleId = vehicleId;
        transfer.FromUserId = fromUserId;
        transfer.ToUserId = toUserId;
        transfer.LicensePlate = licensePlate;
        transfer.Status = TransferStatus.Pending;
        transfer.CreationTime = DateTime.UtcNow;
        transfer.IsDeleted = false;
        return transfer;
    }

    public void Accept()
    {
        Status = TransferStatus.Accepted;
        LastModificationTime = DateTime.UtcNow;
    }

    public void Reject()
    {
        Status = TransferStatus.Rejected;
        LastModificationTime = DateTime.UtcNow;
    }
}

public static class TransferStatus
{
    public const string Pending = "Pending";
    public const string Accepted = "Accepted";
    public const string Rejected = "Rejected";
}
