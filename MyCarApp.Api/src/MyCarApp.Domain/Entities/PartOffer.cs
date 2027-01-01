using MyCarApp.Domain.Entities.Abstractions;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Domain.Entities;

public class PartOffer : EntityBase
{
    public Guid PartRequestId { get; set; }
    public Guid PartsShopId { get; set; }
    public PartQuality Quality { get; set; }
    public decimal Price { get; set; }
    public string? Brand { get; set; }
    public PartRequest? PartRequest { get; set; }
    public PartsShop? PartsShop { get; set; }

    public void Delete()
    {
        IsDeleted = true;
        LastModificationTime = DateTime.UtcNow;
    }
}
