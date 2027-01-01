using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyCarApp.Domain.Entities;

namespace MyCarApp.Infrastructure.Data.EntityConfigurations;

public class RepairConfiguration : IEntityTypeConfiguration<Repair>
{
    public void Configure(EntityTypeBuilder<Repair> builder)
    {
        builder.ToTable("Repairs");
        builder.HasKey(r => r.Id);
        builder.Property(r => r.Id).HasColumnName("Id").ValueGeneratedNever();
        builder.Property(r => r.WorkshopId).HasColumnName("WorkshopId");
        builder.Property(r => r.WorkshopName).HasColumnName("WorkshopName").IsRequired().HasMaxLength(200);
        builder.Property(r => r.Title).HasColumnName("Title").IsRequired().HasMaxLength(200);
        builder.Property(r => r.RepairDate).HasColumnName("RepairDate").IsRequired();
        builder.Property(r => r.Description).HasColumnName("Description").IsRequired().HasMaxLength(500);
        builder.Property(r => r.Mileage).HasColumnName("Mileage");
        builder.Property(r => r.Cost).HasColumnName("Cost");
        builder.Property(r => r.Notes).HasColumnName("Notes").HasMaxLength(1000);
        builder.Property(r => r.InvoiceImageUrl).HasColumnName("InvoiceImageUrl").HasMaxLength(1000);
        builder.Property(r => r.IsDraft).HasColumnName("IsDraft").HasDefaultValue(false);
        builder.Property(r => r.CreationTime).HasColumnName("CreationTime");
        builder.Property(r => r.LastModificationTime).HasColumnName("LastModificationTime");
        builder.Property(r => r.IsDeleted).HasColumnName("IsDeleted").HasDefaultValue(false);
        builder.HasIndex(r => r.Id);
    }
}
