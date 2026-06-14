using MyCarApp.Domain.Entities.Abstractions;

namespace MyCarApp.Domain.Entities;

public class WorkshopAvailableSlot : EntityBase
{
    public Guid WorkshopId { get; set; }
    public DateOnly Date { get; set; }
    public string TimeSlot { get; set; } = string.Empty;

    private WorkshopAvailableSlot() { }

    public static WorkshopAvailableSlot Create(Guid workshopId, DateOnly date, string timeSlot)
    {
        WorkshopAvailableSlot slot = new();
        slot.Id = Guid.NewGuid();
        slot.WorkshopId = workshopId;
        slot.Date = date;
        slot.TimeSlot = timeSlot;
        slot.CreationTime = DateTime.UtcNow;
        slot.IsDeleted = false;
        return slot;
    }
}
