using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyCarApp.Domain.Entities;

namespace MyCarApp.Infrastructure.Data.EntityConfigurations;

public class WorkshopWeeklyScheduleConfiguration : IEntityTypeConfiguration<WorkshopWeeklySchedule>
{
    public void Configure(EntityTypeBuilder<WorkshopWeeklySchedule> builder)
    {
        builder.ToTable("WorkshopWeeklySchedules");
        builder.HasKey(schedule => schedule.Id);
        builder.Property(schedule => schedule.Id).HasColumnName("Id").ValueGeneratedNever();
        builder.Property(schedule => schedule.WorkshopId).HasColumnName("WorkshopId").IsRequired();
        builder.Property(schedule => schedule.DayOfWeek)
            .HasColumnName("DayOfWeek")
            .HasConversion<string>()
            .HasMaxLength(20)
            .IsRequired();
        builder.Property(schedule => schedule.IsOpen).HasColumnName("IsOpen").IsRequired();
        builder.Property(schedule => schedule.OpeningTime).HasColumnName("OpeningTime");
        builder.Property(schedule => schedule.ClosingTime).HasColumnName("ClosingTime");
        builder.Property(schedule => schedule.AppointmentSlots).HasColumnName("AppointmentSlots").HasMaxLength(100);
        builder.Property(schedule => schedule.CreationTime).HasColumnName("CreationTime");
        builder.Property(schedule => schedule.LastModificationTime).HasColumnName("LastModificationTime");
        builder.Property(schedule => schedule.IsDeleted).HasColumnName("IsDeleted").HasDefaultValue(false);
        builder.HasIndex(schedule => new { schedule.WorkshopId, schedule.DayOfWeek }).IsUnique();
        builder.HasOne<Workshop>()
            .WithMany()
            .HasForeignKey(schedule => schedule.WorkshopId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
