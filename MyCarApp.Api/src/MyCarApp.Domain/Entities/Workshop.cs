using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Domain.Entities;

public class Workshop
{
    public Guid Id { get; set; }
    public string Name { get; set; }
    public string Address { get; set; }
    public string PhoneNumber { get; set; }
    public string Email { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public int latitude { get; set; }
    public int longitude { get; set; }
    public List<VehicleType> vehicleTypes { get; set; } = new List<VehicleType>();
    public List<ServiceType> ServiceTypes { get; set; } = new List<ServiceType>();



    public Workshop()
    {
        Id = Guid.NewGuid();
    }

    public void UpdateDetails(string name, string address, string phoneNumber, string email)
    {
        Name = name;
        Address = address;
        PhoneNumber = phoneNumber;
        Email = email;
        UpdatedAt = DateTime.UtcNow;
    }
}
