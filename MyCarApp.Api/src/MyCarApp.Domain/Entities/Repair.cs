namespace MyCarApp.Domain.Entities;

public class Repair
{
    public Guid Id { get; set; }
    public DateTime RepairDate { get; set; }
    public string Description { get; set; }
    public double Cost { get; set; }
    public Guid WorkshopId { get; set; }

}
