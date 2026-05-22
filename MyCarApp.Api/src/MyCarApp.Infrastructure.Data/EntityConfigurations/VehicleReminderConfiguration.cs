using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyCarApp.Domain.Entities;

namespace MyCarApp.Infrastructure.Data.EntityConfigurations;

public class VehicleReminderConfiguration : IEntityTypeConfiguration<VehicleReminder>
{
    public void Configure(EntityTypeBuilder<VehicleReminder> builder)
    {
        builder.ToTable("VehicleReminders");
        builder.HasKey(v => v.Id);
        builder.Property(v => v.Id).HasColumnName("Id").ValueGeneratedNever();
        builder.Property(v => v.VehicleId).HasColumnName("VehicleId").IsRequired();
        builder.Property(v => v.OilServiceInterval).HasColumnName("OilServiceInterval");
        builder.Property(v => v.VehicleInspectionInterval).HasColumnName("VehicleInspectionInterval");
        builder.Property(v => v.UpdateMileageIntervalReminder).HasColumnName("UpdateMileageIntervalReminder");
        builder.Property(v => v.CreationTime).HasColumnName("CreationTime");
        builder.Property(v => v.LastModificationTime).HasColumnName("LastModificationTime");
        builder.Property(v => v.IsDeleted).HasColumnName("IsDeleted").HasDefaultValue(false);
        builder.HasIndex(v => v.VehicleId).IsUnique();
    }
}
