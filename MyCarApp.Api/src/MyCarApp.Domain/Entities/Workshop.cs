using MyCarApp.Domain.Entities.Abstractions;

namespace MyCarApp.Domain.Entities;

public class Workshop : EntityBase
{
    public string Name { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public double Latitude { get; set; }
    public double Longitude { get; set; }
    public string? SupportedBrands { get; set; }
    public string? SupportedServices { get; set; }
    public string? Features { get; set; }
    public TimeSpan? OpeningTime { get; set; }
    public TimeSpan? ClosingTime { get; set; }
    public double Rating { get; set; }

    private Workshop() { }

    public static Workshop Create(string name, string address, string phoneNumber, string email,
        double latitude, double longitude)
    {
        Workshop workshop = new();
        workshop.Id = Guid.NewGuid();
        workshop.Name = name;
        workshop.Address = address;
        workshop.PhoneNumber = phoneNumber;
        workshop.Email = email;
        workshop.Latitude = latitude;
        workshop.Longitude = longitude;
        workshop.CreationTime = DateTime.UtcNow;
        workshop.IsDeleted = false;
        return workshop;
    }

    public void UpdateDetails(string name, string address, string phoneNumber, string email)
    {
        Name = name;
        Address = address;
        PhoneNumber = phoneNumber;
        Email = email;
        LastModificationTime = DateTime.UtcNow;
    }
}
