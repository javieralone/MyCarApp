using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Domain.Entities;

public class Vehicle
{
    public Guid Id { get; set; }
    public string Brand { get; set; }
    public string Model { get; set; }
    public string Alias { get; set; }
    public string LicensePlate { get; set; }
    public Status Status { get; set; }
    public VehicleDetails VehicleDetails { get; set; }
    public VehicleReminder VehicleReminder { get; set; }
    public List<Repair> Repairs { get; set; } = new List<Repair>();
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

}
