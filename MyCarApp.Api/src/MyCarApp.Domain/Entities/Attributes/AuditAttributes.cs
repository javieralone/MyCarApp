using MyCarApp.Domain.Entities.Interfaces;

namespace MyCarApp.Domain.Entities.Attributes;

public class AuditAttributes : IAuditAttributes
{
    public long? CreatorUserId { get; set; }
    public DateTime? CreationTime { get; set; }
    public long? LastModifierUserId { get; set; }
    public DateTime? LastModificationTime { get; set; }
    public bool IsDeleted { get; set; }
}
