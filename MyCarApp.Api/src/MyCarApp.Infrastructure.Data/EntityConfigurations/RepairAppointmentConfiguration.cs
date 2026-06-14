using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Infrastructure.Data.EntityConfigurations;

public class RepairAppointmentConfiguration : IEntityTypeConfiguration<RepairAppointment>
{
    public void Configure(EntityTypeBuilder<RepairAppointment> builder)
    {
        builder.ToTable("RepairAppointments");
        builder.HasKey(r => r.Id);
        builder.Property(r => r.Id).HasColumnName("Id").ValueGeneratedNever();
        builder.Property(r => r.UserId).HasColumnName("UserId").IsRequired().HasMaxLength(450);
        builder.Property(r => r.VehicleId).HasColumnName("VehicleId").IsRequired();
        builder.Property(r => r.WorkshopId).HasColumnName("WorkshopId").IsRequired();
        builder.Property(r => r.AppointmentDate).HasColumnName("AppointmentDate").IsRequired().HasColumnType("date");
        builder.Property(r => r.TimeSlot).HasColumnName("TimeSlot").IsRequired().HasMaxLength(20);
        builder.Property(r => r.ServiceType).HasColumnName("ServiceType").IsRequired().HasMaxLength(100).HasConversion<string>();
        builder.Property(r => r.Status).HasColumnName("Status").IsRequired().HasMaxLength(20).HasConversion<string>().HasDefaultValue(AppointmentStatus.Scheduled);
        builder.Property(r => r.Notes).HasColumnName("Notes").HasMaxLength(500);
        builder.Property(r => r.EstimatedCompletionDate).HasColumnName("EstimatedCompletionDate");
        builder.Property(r => r.CreationTime).HasColumnName("CreationTime");
        builder.Property(r => r.LastModificationTime).HasColumnName("LastModificationTime");
        builder.Property(r => r.IsDeleted).HasColumnName("IsDeleted").HasDefaultValue(false);
        builder.HasIndex(r => r.UserId);
        builder.HasIndex(r => r.VehicleId);
        builder.HasIndex(r => r.WorkshopId);
    }
}
