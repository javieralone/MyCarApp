using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Infrastructure.Data.EntityConfigurations;

public class EmailNotificationConfiguration : IEntityTypeConfiguration<EmailNotification>
{
    public void Configure(EntityTypeBuilder<EmailNotification> builder)
    {
        builder.ToTable("EmailNotifications");
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Id).HasColumnName("Id").ValueGeneratedNever();
        builder.Property(e => e.To).HasColumnName("To").IsRequired().HasMaxLength(200);
        builder.Property(e => e.Subject).HasColumnName("Subject").IsRequired().HasMaxLength(500);
        builder.Property(e => e.Body).HasColumnName("Body").IsRequired();
        builder.Property(e => e.Type).HasColumnName("Type").IsRequired().HasDefaultValue(EmailNotificationType.PasswordReset);
        builder.Property(e => e.Status).HasColumnName("Status").IsRequired().HasDefaultValue(EmailNotificationStatus.Pending);
        builder.Property(e => e.SentAt).HasColumnName("SentAt");
        builder.Property(e => e.CreatedAt).HasColumnName("CreatedAt").IsRequired();
        builder.HasIndex(e => e.Status);
    }
}
