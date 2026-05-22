namespace MyCarApp.Domain.Entities.Interfaces;

public interface IAuditAttributes
{
    long? CreatorUserId { get; set; }
    DateTime? CreationTime { get; set; }
    long? LastModifierUserId { get; set; }
    DateTime? LastModificationTime { get; set; }
    bool IsDeleted { get; set; }
}
