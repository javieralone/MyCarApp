namespace MyCarApp.Domain.Enumerations;

public enum AppointmentStatus
{
    Scheduled,
    CheckedIn,
    InRepair,
    RepairCompleted,
    PartsOrdered,
    PartsReceived,
    ReadyForPickup,
    PickedUp,
    Cancelled,
    Rejected
}
