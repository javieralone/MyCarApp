using MyCarApp.Domain.Entities.Abstractions;

namespace MyCarApp.Domain.Entities;

public class Repair : EntityBase
{
    public Guid VehicleId { get; set; }
    public Guid? WorkshopId { get; set; }
    public string WorkshopName { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public DateTime RepairDate { get; set; }
    public string Description { get; set; } = string.Empty;
    public int? Mileage { get; set; }
    public double Cost { get; set; }
    public string? Notes { get; set; }
    public string? InvoiceImageUrl { get; set; }
    public bool IsDraft { get; set; }

    private Repair() { }

    public static Repair Create(Guid vehicleId, Guid? workshopId, string workshopName,
        string title, DateTime repairDate, string description, double cost, string? notes)
    {
        Repair repair = new();
        repair.Id = Guid.NewGuid();
        repair.VehicleId = vehicleId;
        repair.WorkshopId = workshopId;
        repair.WorkshopName = workshopName;
        repair.Title = title;
        repair.RepairDate = repairDate;
        repair.Description = description;
        repair.Cost = cost;
        repair.Notes = notes;
        repair.CreationTime = DateTime.UtcNow;
        repair.IsDeleted = false;
        return repair;
    }

    public void UpdateDraft(
        string title,
        DateTime repairDate,
        string description,
        int mileage,
        double cost,
        string? notes)
    {
        Title = title;
        RepairDate = repairDate;
        Description = description;
        Mileage = mileage;
        Cost = cost;
        Notes = notes;
        LastModificationTime = DateTime.UtcNow;
    }

    public void DeleteDraft()
    {
        IsDeleted = true;
        LastModificationTime = DateTime.UtcNow;
    }
}
