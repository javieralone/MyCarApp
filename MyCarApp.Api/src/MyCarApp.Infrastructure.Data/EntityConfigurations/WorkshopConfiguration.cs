using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyCarApp.Domain.Entities;

namespace MyCarApp.Infrastructure.Data.EntityConfigurations;

public class WorkshopConfiguration : IEntityTypeConfiguration<Workshop>
{
    public void Configure(EntityTypeBuilder<Workshop> builder)
    {
        builder.ToTable("Workshops");
        builder.HasKey(w => w.Id);
        builder.Property(w => w.Id).HasColumnName("Id").ValueGeneratedNever();
        builder.Property(w => w.OwnerUserId).HasColumnName("OwnerUserId");
        builder.Property(w => w.Name).HasColumnName("Name").IsRequired().HasMaxLength(200);
        builder.Property(w => w.Address).HasColumnName("Address").IsRequired().HasMaxLength(500);
        builder.Property(w => w.PhoneNumber).HasColumnName("PhoneNumber").IsRequired().HasMaxLength(50);
        builder.Property(w => w.Email).HasColumnName("Email").IsRequired().HasMaxLength(200);
        builder.Property(w => w.Latitude).HasColumnName("Latitude");
        builder.Property(w => w.Longitude).HasColumnName("Longitude");
        builder.Property(w => w.SupportedBrands).HasColumnName("SupportedBrands").HasMaxLength(1000);
        builder.Property(w => w.VehicleType)
            .HasColumnName("VehicleType")
            .HasConversion<string>()
            .HasMaxLength(20);
        builder.Property(w => w.SupportedServices).HasColumnName("SupportedServices").HasMaxLength(500);
        builder.Property(w => w.Features).HasColumnName("Features").HasMaxLength(500);
        builder.Property(w => w.OpeningTime).HasColumnName("OpeningTime");
        builder.Property(w => w.ClosingTime).HasColumnName("ClosingTime");
        builder.Property(w => w.OpeningDays).HasColumnName("OpeningDays").HasMaxLength(100);
        builder.Property(w => w.TimeZoneId).HasColumnName("TimeZoneId").HasMaxLength(100);
        builder.Property(w => w.Rating).HasColumnName("Rating").HasDefaultValue(0.0);
        builder.Property(w => w.CreationTime).HasColumnName("CreationTime");
        builder.Property(w => w.LastModificationTime).HasColumnName("LastModificationTime");
        builder.Property(w => w.IsDeleted).HasColumnName("IsDeleted").HasDefaultValue(false);
        builder.HasIndex(w => w.OwnerUserId).IsUnique().HasFilter("[OwnerUserId] IS NOT NULL");
        builder.HasOne<User>().WithMany().HasForeignKey(w => w.OwnerUserId).OnDelete(DeleteBehavior.Restrict);
    }
}
