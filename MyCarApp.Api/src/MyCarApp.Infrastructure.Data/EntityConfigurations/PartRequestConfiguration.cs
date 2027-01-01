using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyCarApp.Domain.Entities;

namespace MyCarApp.Infrastructure.Data.EntityConfigurations;

public class PartRequestConfiguration : IEntityTypeConfiguration<PartRequest>
{
    public void Configure(EntityTypeBuilder<PartRequest> builder)
    {
        builder.ToTable("PartRequests");
        builder.HasKey(request => request.Id);
        builder.Property(request => request.Id).ValueGeneratedNever();
        builder.Property(request => request.Title).IsRequired().HasMaxLength(200);
        builder.Property(request => request.Category).HasConversion<string>().IsRequired().HasMaxLength(30);
        builder.Property(request => request.Description).HasMaxLength(1000);
        builder.Property(request => request.PhotoUrl).HasMaxLength(1000);
        builder.Property(request => request.VehicleBrand).IsRequired().HasMaxLength(100);
        builder.Property(request => request.VehicleModel).IsRequired().HasMaxLength(100);
        builder.Property(request => request.ChassisNumber).HasMaxLength(100);
        builder.Property(request => request.EngineNumber).HasMaxLength(100);
        builder.Property(request => request.FuelType).HasMaxLength(50);
        builder.Property(request => request.TransmissionType).HasMaxLength(50);
        builder.Property(request => request.CreationTime);
        builder.Property(request => request.LastModificationTime);
        builder.Property(request => request.IsDeleted).HasDefaultValue(false);
        builder.HasIndex(request => new { request.WorkshopId, request.VehicleId, request.IsDeleted });
        builder.HasOne(request => request.Workshop).WithMany().HasForeignKey(request => request.WorkshopId)
            .OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(request => request.Vehicle).WithMany().HasForeignKey(request => request.VehicleId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
