using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Infrastructure.Data.EntityConfigurations;

public class VehicleConfiguration : IEntityTypeConfiguration<Vehicle>
{
    public void Configure(EntityTypeBuilder<Vehicle> builder)
    {
        builder.ToTable("Vehicles");
        builder.HasKey(v => v.Id);

        builder.Property(v => v.Id)
            .HasColumnName("Id")
            .ValueGeneratedNever();

        builder.Property(v => v.UserId)
            .HasColumnName("UserId")
            .IsRequired()
            .HasMaxLength(450);

        builder.Property(v => v.Brand)
            .HasColumnName("Brand")
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(v => v.Model)
            .HasColumnName("Model")
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(v => v.Alias)
            .HasColumnName("Alias")
            .HasMaxLength(100);

        builder.Property(v => v.LicensePlate)
            .HasColumnName("LicensePlate")
            .IsRequired()
            .HasMaxLength(20);

        builder.Property(v => v.Photo)
            .HasColumnName("Photo")
            .HasMaxLength(500);

        builder.Property(v => v.Year)
            .HasColumnName("Year");

        builder.Property(v => v.Mileage)
            .HasColumnName("Mileage");

        builder.Property(v => v.CreatorUserId)
            .HasColumnName("CreatorUserId");

        builder.Property(v => v.CreationTime)
            .HasColumnName("CreationTime");

        builder.Property(v => v.LastModifierUserId)
            .HasColumnName("LastModifierUserId");

        builder.Property(v => v.LastModificationTime)
            .HasColumnName("LastModificationTime");

        builder.Property(v => v.Type)
            .HasColumnName("Type")
            .IsRequired()
            .HasMaxLength(20)
            .HasConversion<string>()
            .HasDefaultValue(VehicleType.Car);

        builder.Property(v => v.Status)
            .HasColumnName("Status")
            .IsRequired()
            .HasMaxLength(20)
            .HasConversion<string>()
            .HasDefaultValue(VehicleStatus.Available);

        builder.Property(v => v.IsDeleted)
            .HasColumnName("IsDeleted")
            .HasDefaultValue(false);

        builder.HasIndex(v => v.UserId);
    }
}
