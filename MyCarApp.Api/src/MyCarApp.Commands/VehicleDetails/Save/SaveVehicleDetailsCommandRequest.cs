using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Commands.VehicleDetails.Save;

public class SaveVehicleDetailsCommandRequest
{
    public string? ChasisNumber { get; set; }
    public string? EngineNumber { get; set; }
    public OilType? OilType { get; set; }
    public string? OilSAE { get; set; }
    public string? AirPressure { get; set; }
    public string? FuelType { get; set; }
    public string? TransmissionType { get; set; }
    public string? AcRefrigerantCode { get; set; }
}
