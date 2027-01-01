using MyCarApp.Domain.Entities.Abstractions;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Domain.Entities;

public class PartRequest : EntityBase
{
    public Guid WorkshopId { get; set; }
    public Guid VehicleId { get; set; }
    public string Title { get; set; } = string.Empty;
    public PartRequestCategory Category { get; set; }
    public string? Description { get; set; }
    public string? PhotoUrl { get; set; }
    public string VehicleBrand { get; set; } = string.Empty;
    public string VehicleModel { get; set; } = string.Empty;
    public string? ChassisNumber { get; set; }
    public string? EngineNumber { get; set; }
    public int Year { get; set; }
    public string? FuelType { get; set; }
    public string? TransmissionType { get; set; }
    public Workshop? Workshop { get; set; }
    public Vehicle? Vehicle { get; set; }

    private PartRequest() { }

    public static PartRequest Create(
        Guid workshopId,
        Vehicle vehicle,
        VehicleDetails? details,
        PartRequestCategory category,
        string title,
        string? description)
    {
        return new PartRequest
        {
            Id = Guid.NewGuid(),
            WorkshopId = workshopId,
            VehicleId = vehicle.Id,
            Title = title.Trim(),
            Category = category,
            Description = string.IsNullOrWhiteSpace(description) ? null : description.Trim(),
            VehicleBrand = vehicle.Brand,
            VehicleModel = vehicle.Model,
            ChassisNumber = details?.ChasisNumber,
            EngineNumber = details?.EngineNumber,
            Year = vehicle.Year,
            FuelType = details?.FuelType,
            TransmissionType = details?.TransmissionType,
            CreationTime = DateTime.UtcNow,
            IsDeleted = false,
        };
    }

    public void Delete()
    {
        IsDeleted = true;
        LastModificationTime = DateTime.UtcNow;
    }
}
