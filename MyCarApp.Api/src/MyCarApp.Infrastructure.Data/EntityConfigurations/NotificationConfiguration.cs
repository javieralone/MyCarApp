using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyCarApp.Domain.Entities;

namespace MyCarApp.Infrastructure.Data.EntityConfigurations;

public class NotificationConfiguration : IEntityTypeConfiguration<Notification>
{
    public void Configure(EntityTypeBuilder<Notification> builder)
    {
        builder.ToTable("Notifications");
        builder.HasKey(n => n.Id);
        builder.Property(n => n.Id).HasColumnName("Id").ValueGeneratedNever();
        builder.Property(n => n.UserId).HasColumnName("UserId").IsRequired();
        builder.Property(n => n.Title).HasColumnName("Title").IsRequired().HasMaxLength(200);
        builder.Property(n => n.Message).HasColumnName("Message").IsRequired().HasMaxLength(1000);
        builder.Property(n => n.Type).HasColumnName("Type").IsRequired().HasMaxLength(20);
        builder.Property(n => n.IsRead).HasColumnName("IsRead").HasDefaultValue(false);
        builder.Property(n => n.RelatedVehicleId).HasColumnName("RelatedVehicleId");
        builder.Property(n => n.RelatedTransferId).HasColumnName("RelatedTransferId");
        builder.Property(n => n.CreationTime).HasColumnName("CreationTime");
        builder.Property(n => n.LastModificationTime).HasColumnName("LastModificationTime");
        builder.Property(n => n.IsDeleted).HasColumnName("IsDeleted").HasDefaultValue(false);
        builder.HasIndex(n => n.Id);
        builder.HasIndex(n => n.UserId);
    }
}
