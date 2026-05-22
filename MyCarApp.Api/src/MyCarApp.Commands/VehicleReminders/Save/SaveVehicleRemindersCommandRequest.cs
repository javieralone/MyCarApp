namespace MyCarApp.Commands.VehicleReminders.Save;

public class SaveVehicleRemindersCommandRequest
{
    public int OilServiceInterval { get; set; }
    public int VehicleInspectionInterval { get; set; }
    public int UpdateMileageIntervalReminder { get; set; }
}
