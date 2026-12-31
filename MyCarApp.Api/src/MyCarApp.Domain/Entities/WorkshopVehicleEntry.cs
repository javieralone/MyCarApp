using MyCarApp.Domain.Entities.Abstractions;

namespace MyCarApp.Domain.Entities;

public class WorkshopVehicleEntry : EntityBase
{
    public Guid WorkshopId { get; set; }
    public Guid VehicleId { get; set; }
    public string Status { get; set; } = "Entered";
    public DateTime EnteredAt { get; set; }
    public Workshop? Workshop { get; set; }
    public Vehicle? Vehicle { get; set; }

    private WorkshopVehicleEntry() { }

    public static WorkshopVehicleEntry Create(Guid workshopId, Guid vehicleId)
    {
        return new WorkshopVehicleEntry
        {
            Id = Guid.NewGuid(),
            WorkshopId = workshopId,
            VehicleId = vehicleId,
            Status = "Entered",
            EnteredAt = DateTime.UtcNow,
            CreationTime = DateTime.UtcNow,
            IsDeleted = false,
        };
    }
}
