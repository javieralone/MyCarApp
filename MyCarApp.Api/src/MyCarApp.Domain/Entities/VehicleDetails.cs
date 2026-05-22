using MyCarApp.Domain.Entities.Abstractions;

namespace MyCarApp.Domain.Entities;

public class VehicleDetails : EntityBase
{
    public Guid VehicleId { get; set; }
    public string? ChasisNumber { get; set; }
    public string? EngineNumber { get; set; }
    public string? OilType { get; set; }
    public string? OilSAE { get; set; }
    public string? AirPressure { get; set; }
    public string? FuelType { get; set; }
    public string? TransmissionType { get; set; }

    private VehicleDetails() { }

    public static VehicleDetails Create(Guid vehicleId)
    {
        VehicleDetails details = new();
        details.Id = Guid.NewGuid();
        details.VehicleId = vehicleId;
        details.CreationTime = DateTime.UtcNow;
        details.IsDeleted = false;
        return details;
    }

    public void Update(string? chasisNumber, string? engineNumber, string? oilType, string? oilSAE,
        string? airPressure, string? fuelType, string? transmissionType)
    {
        ChasisNumber = chasisNumber;
        EngineNumber = engineNumber;
        OilType = oilType;
        OilSAE = oilSAE;
        AirPressure = airPressure;
        FuelType = fuelType;
        TransmissionType = transmissionType;
        LastModificationTime = DateTime.UtcNow;
    }
}
