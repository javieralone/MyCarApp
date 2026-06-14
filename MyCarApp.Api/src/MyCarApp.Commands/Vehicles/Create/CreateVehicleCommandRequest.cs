using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Commands.Vehicles.Create;

public class CreateVehicleCommandRequest
{
    public string Brand { get; set; }
    public string Model { get; set; }
    public string? Alias { get; set; }
    public string LicensePlate { get; set; }
    public int Year { get; set; }
    public int Mileage { get; set; }
    public VehicleType Type { get; set; } = VehicleType.Car;
}
