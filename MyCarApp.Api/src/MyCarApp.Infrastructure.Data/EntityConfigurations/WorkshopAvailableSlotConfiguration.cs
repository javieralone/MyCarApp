using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyCarApp.Domain.Entities;

namespace MyCarApp.Infrastructure.Data.EntityConfigurations;

public class WorkshopAvailableSlotConfiguration : IEntityTypeConfiguration<WorkshopAvailableSlot>
{
    public void Configure(EntityTypeBuilder<WorkshopAvailableSlot> builder)
    {
        builder.ToTable("WorkshopAvailableSlots");
        builder.HasKey(s => s.Id);
        builder.Property(s => s.Id).HasColumnName("Id").ValueGeneratedNever();
        builder.Property(s => s.WorkshopId).HasColumnName("WorkshopId").IsRequired();
        builder.Property(s => s.Date).HasColumnName("Date").IsRequired();
        builder.Property(s => s.TimeSlot).HasColumnName("TimeSlot").IsRequired().HasMaxLength(5);
        builder.Property(s => s.CreationTime).HasColumnName("CreationTime");
        builder.Property(s => s.LastModificationTime).HasColumnName("LastModificationTime");
        builder.Property(s => s.IsDeleted).HasColumnName("IsDeleted").HasDefaultValue(false);
        builder.HasIndex(s => new { s.WorkshopId, s.Date, s.TimeSlot }).IsUnique();
    }
}
