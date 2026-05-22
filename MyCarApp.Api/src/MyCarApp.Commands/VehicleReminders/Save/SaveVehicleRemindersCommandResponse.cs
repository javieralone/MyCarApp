namespace MyCarApp.Commands.VehicleReminders.Save;

public record SaveVehicleRemindersCommandResponse(
    Guid Id,
    Guid VehicleId,
    int OilServiceInterval,
    int VehicleInspectionInterval,
    int UpdateMileageIntervalReminder
);
