using MyCarApp.Domain.Entities.Abstractions;

namespace MyCarApp.Domain.Entities;

public class VehicleReminder : EntityBase
{
    public Guid VehicleId { get; set; }
    public int OilServiceInterval { get; set; }
    public int VehicleInspectionInterval { get; set; }
    public int UpdateMileageIntervalReminder { get; set; }

    private VehicleReminder() { }

    public static VehicleReminder Create(Guid vehicleId)
    {
        VehicleReminder reminder = new();
        reminder.Id = Guid.NewGuid();
        reminder.VehicleId = vehicleId;
        reminder.CreationTime = DateTime.UtcNow;
        reminder.IsDeleted = false;
        return reminder;
    }

    public void Update(int oilServiceInterval, int vehicleInspectionInterval, int updateMileageIntervalReminder)
    {
        OilServiceInterval = oilServiceInterval;
        VehicleInspectionInterval = vehicleInspectionInterval;
        UpdateMileageIntervalReminder = updateMileageIntervalReminder;
        LastModificationTime = DateTime.UtcNow;
    }
}
