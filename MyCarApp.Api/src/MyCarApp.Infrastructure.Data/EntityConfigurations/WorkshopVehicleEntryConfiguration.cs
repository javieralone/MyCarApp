using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyCarApp.Domain.Entities;

namespace MyCarApp.Infrastructure.Data.EntityConfigurations;

public class WorkshopVehicleEntryConfiguration : IEntityTypeConfiguration<WorkshopVehicleEntry>
{
    public void Configure(EntityTypeBuilder<WorkshopVehicleEntry> builder)
    {
        builder.ToTable("WorkshopVehicleEntries");
        builder.HasKey(entry => entry.Id);
        builder.Property(entry => entry.Id).HasColumnName("Id").ValueGeneratedNever();
        builder.Property(entry => entry.WorkshopId).HasColumnName("WorkshopId").IsRequired();
        builder.Property(entry => entry.VehicleId).HasColumnName("VehicleId").IsRequired();
        builder.Property(entry => entry.Status)
            .HasColumnName("Status")
            .HasConversion<string>()
            .IsRequired()
            .HasMaxLength(30);
        builder.Property(entry => entry.EnteredAt).HasColumnName("EnteredAt").IsRequired();
        builder.Property(entry => entry.CreationTime).HasColumnName("CreationTime");
        builder.Property(entry => entry.LastModificationTime).HasColumnName("LastModificationTime");
        builder.Property(entry => entry.IsDeleted).HasColumnName("IsDeleted").HasDefaultValue(false);
        builder.HasIndex(entry => new { entry.WorkshopId, entry.VehicleId })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");
        builder.HasOne(entry => entry.Workshop).WithMany().HasForeignKey(entry => entry.WorkshopId)
            .OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(entry => entry.Vehicle).WithMany().HasForeignKey(entry => entry.VehicleId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
