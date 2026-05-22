using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyCarApp.Domain.Entities;

namespace MyCarApp.Infrastructure.Data.EntityConfigurations;

public class TransferConfiguration : IEntityTypeConfiguration<Transfer>
{
    public void Configure(EntityTypeBuilder<Transfer> builder)
    {
        builder.ToTable("Transfers");
        builder.HasKey(t => t.Id);
        builder.Property(t => t.Id).HasColumnName("Id").ValueGeneratedNever();
        builder.Property(t => t.VehicleId).HasColumnName("VehicleId").IsRequired();
        builder.Property(t => t.FromUserId).HasColumnName("FromUserId").IsRequired().HasMaxLength(450);
        builder.Property(t => t.ToUserId).HasColumnName("ToUserId").IsRequired().HasMaxLength(450);
        builder.Property(t => t.LicensePlate).HasColumnName("LicensePlate").IsRequired().HasMaxLength(20);
        builder.Property(t => t.Status).HasColumnName("Status").IsRequired().HasMaxLength(20)
            .HasDefaultValue(TransferStatus.Pending);
        builder.Property(t => t.CreationTime).HasColumnName("CreationTime");
        builder.Property(t => t.LastModificationTime).HasColumnName("LastModificationTime");
        builder.Property(t => t.IsDeleted).HasColumnName("IsDeleted").HasDefaultValue(false);
        builder.HasIndex(t => t.ToUserId);
        builder.HasIndex(t => t.VehicleId);
    }
}
