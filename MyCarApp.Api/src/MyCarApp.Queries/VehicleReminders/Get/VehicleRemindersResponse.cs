namespace MyCarApp.Queries.VehicleReminders.Get;

public record VehicleRemindersResponse(
    Guid Id,
    Guid VehicleId,
    int OilServiceInterval,
    int VehicleInspectionInterval,
    int UpdateMileageIntervalReminder
);
