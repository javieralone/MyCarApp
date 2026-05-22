namespace MyCarApp.Queries.Workshops.Search;

public class SearchWorkshopsRequest
{
    public string? Brand { get; set; }
    public string? Model { get; set; }
    public string? ServiceType { get; set; }
    public Guid? VehicleId { get; set; }
}
