using MyCarApp.Domain.Entities.Abstractions;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Domain.Entities;

public class WorkshopVehicleEntry : EntityBase
{
    public Guid WorkshopId { get; set; }
    public Guid VehicleId { get; set; }
    public VehicleStatus Status { get; private set; } = VehicleStatus.CheckedIn;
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
            Status = VehicleStatus.CheckedIn,
            EnteredAt = DateTime.UtcNow,
            CreationTime = DateTime.UtcNow,
            IsDeleted = false,
        };
    }

    public bool TryTransitionTo(VehicleStatus nextStatus)
    {
        bool isValidTransition = Status switch
        {
            VehicleStatus.CheckedIn => nextStatus == VehicleStatus.InRepair,
            VehicleStatus.InRepair => nextStatus == VehicleStatus.ReadyForPickup,
            VehicleStatus.ReadyForPickup => nextStatus == VehicleStatus.PickedUp,
            _ => false,
        };
        if (!isValidTransition)
            return false;

        Status = nextStatus;
        LastModificationTime = DateTime.UtcNow;
        return true;
    }
}
