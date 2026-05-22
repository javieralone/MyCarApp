using MyCarApp.Domain.Entities.Attributes;

namespace MyCarApp.Domain.Entities.Abstractions;

public abstract class EntityBase : AuditAttributes
{
    public Guid Id { get; set; }
}
