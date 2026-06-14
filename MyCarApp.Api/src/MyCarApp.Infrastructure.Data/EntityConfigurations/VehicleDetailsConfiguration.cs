using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyCarApp.Domain.Enumerations;
using VehicleDetailsEntity = MyCarApp.Domain.Entities.VehicleDetails;

namespace MyCarApp.Infrastructure.Data.EntityConfigurations;

public class VehicleDetailsConfiguration : IEntityTypeConfiguration<VehicleDetailsEntity>
{
    public void Configure(EntityTypeBuilder<VehicleDetailsEntity> builder)
    {
        builder.ToTable("VehicleDetails");
        builder.HasKey(v => v.Id);
        builder.Property(v => v.Id).HasColumnName("Id").ValueGeneratedNever();
        builder.Property(v => v.VehicleId).HasColumnName("VehicleId").IsRequired();
        builder.Property(v => v.ChasisNumber).HasColumnName("ChasisNumber").HasMaxLength(100);
        builder.Property(v => v.EngineNumber).HasColumnName("EngineNumber").HasMaxLength(100);
        builder.Property(v => v.OilType).HasColumnName("OilType").HasMaxLength(50).HasConversion<string>();
        builder.Property(v => v.OilSAE).HasColumnName("OilSAE").HasMaxLength(20);
        builder.Property(v => v.AirPressure).HasColumnName("AirPressure").HasMaxLength(20);
        builder.Property(v => v.FuelType).HasColumnName("FuelType").HasMaxLength(50);
        builder.Property(v => v.TransmissionType).HasColumnName("TransmissionType").HasMaxLength(50);
        builder.Property(v => v.AcRefrigerantCode).HasColumnName("AcRefrigerantCode").HasMaxLength(50);
        builder.Property(v => v.CreationTime).HasColumnName("CreationTime");
        builder.Property(v => v.LastModificationTime).HasColumnName("LastModificationTime");
        builder.Property(v => v.IsDeleted).HasColumnName("IsDeleted").HasDefaultValue(false);
        builder.HasIndex(v => v.VehicleId).IsUnique();
    }
}
