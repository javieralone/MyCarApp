using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Queries.Workshops.Search;

public class SearchWorkshopsRequest
{
    public string? Brand { get; set; }
    public VehicleType? VehicleType { get; set; }
    public string? ServiceType { get; set; }
    public double UserLatitude { get; set; }
    public double UserLongitude { get; set; }
    public double RadiusKm { get; set; } = 20;
}
