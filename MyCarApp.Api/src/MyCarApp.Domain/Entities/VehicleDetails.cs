using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Domain.Entities;

public class VehicleDetails
{
    public string ChasisNumber { get; set; }
    public string EngineNumber { get; set; }
    public string OilType { get; set; }
    public string AirPressure { get; set; }
    public string FuelType { get; set; }
    public string TransmissionType { get; set; }
    public int Year { get; set; }
    public int Mileage { get; set; }
    public VehicleType Type { get; set; }
}
