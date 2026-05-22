using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyCarApp.Domain.Entities;

namespace MyCarApp.Infrastructure.Data.EntityConfigurations;

public class VehiclePhotoConfiguration : IEntityTypeConfiguration<VehiclePhoto>
{
    public void Configure(EntityTypeBuilder<VehiclePhoto> builder)
    {
        builder.ToTable("VehiclePhotos");
        builder.HasKey(p => p.Id);

        builder.Property(p => p.Id)
            .HasColumnName("Id")
            .ValueGeneratedNever();

        builder.Property(p => p.VehicleId)
            .HasColumnName("VehicleId")
            .IsRequired();

        builder.Property(p => p.UserId)
            .HasColumnName("UserId")
            .IsRequired()
            .HasMaxLength(450);

        builder.Property(p => p.FileName)
            .HasColumnName("FileName")
            .IsRequired()
            .HasMaxLength(260);

        builder.Property(p => p.Url)
            .HasColumnName("Url")
            .IsRequired()
            .HasMaxLength(2000);

        builder.Property(p => p.IsDefault)
            .HasColumnName("IsDefault")
            .HasDefaultValue(false);

        builder.Property(p => p.CreationTime)
            .HasColumnName("CreationTime");

        builder.Property(p => p.LastModificationTime)
            .HasColumnName("LastModificationTime");

        builder.Property(p => p.IsDeleted)
            .HasColumnName("IsDeleted")
            .HasDefaultValue(false);

        builder.HasIndex(p => p.VehicleId);
    }
}
