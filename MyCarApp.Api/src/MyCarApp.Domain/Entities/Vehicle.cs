using MyCarApp.Domain.Entities.Abstractions;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Domain.Entities;

public class Vehicle : EntityBase
{
    public Guid UserId { get; set; }
    public string Brand { get; set; }
    public string Model { get; set; }
    public string? Alias { get; set; }
    public string LicensePlate { get; set; }
    public string? Photo { get; set; }
    public int Year { get; set; }
    public int Mileage { get; set; }
    public VehicleStatus Status { get; private set; } = VehicleStatus.Available;

    private Vehicle() { }

    public static Vehicle Create(Guid userId, string brand, string model, string licensePlate, string? alias, string? photo, int year, int mileage)
    {
        Vehicle vehicle = new();
        vehicle.Id = Guid.NewGuid();
        vehicle.UserId = userId;
        vehicle.Brand = brand;
        vehicle.Model = model;
        vehicle.LicensePlate = licensePlate;
        vehicle.Alias = alias;
        vehicle.Photo = photo;
        vehicle.Year = year;
        vehicle.Mileage = mileage;
        vehicle.Status = VehicleStatus.Available;
        vehicle.CreationTime = DateTime.UtcNow;
        vehicle.IsDeleted = false;
        return vehicle;
    }

    public void Update(string brand, string model, string licensePlate, string? alias, string? photo, int year, int mileage)
    {
        Brand = brand;
        Model = model;
        LicensePlate = licensePlate;
        Alias = alias;
        Photo = photo;
        Year = year;
        Mileage = mileage;
        LastModificationTime = DateTime.UtcNow;
    }

    public void SetInTransfer()
    {
        Status = VehicleStatus.Transfering;
        LastModificationTime = DateTime.UtcNow;
    }

    public void CancelTransfer()
    {
        Status = VehicleStatus.Available;
        LastModificationTime = DateTime.UtcNow;
    }

    public void Transfer(Guid newUserId)
    {
        UserId = newUserId;
        Status = VehicleStatus.Available;
        LastModificationTime = DateTime.UtcNow;
    }

    public void Delete()
    {
        Status = VehicleStatus.Unavailable;
        IsDeleted = true;
        LastModificationTime = DateTime.UtcNow;
    }
}
