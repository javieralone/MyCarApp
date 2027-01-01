using MyCarApp.Domain.Entities.Abstractions;

namespace MyCarApp.Domain.Entities;

public class PartsShopRequestDismissal : EntityBase
{
    public Guid PartsShopId { get; set; }
    public Guid PartRequestId { get; set; }
    public PartsShop? PartsShop { get; set; }
    public PartRequest? PartRequest { get; set; }
}
