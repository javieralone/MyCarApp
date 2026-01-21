namespace MyCarApp.Domain.Enumerations;

public enum Status
{
    Available,
    CheckedIn,
    InRepair,
    RepairCompleted,
    PartsOrdered,
    PartsReceived,
    ReadyForPickup,
    PickedUp,
    Unavailable
}
