using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyCarApp.Domain.Entities;

namespace MyCarApp.Infrastructure.Data.EntityConfigurations;

public class PasswordResetTokenConfiguration : IEntityTypeConfiguration<PasswordResetToken>
{
    public void Configure(EntityTypeBuilder<PasswordResetToken> builder)
    {
        builder.ToTable("PasswordResetTokens");
        builder.HasKey(p => p.Id);
        builder.Property(p => p.Id).HasColumnName("Id").ValueGeneratedNever();
        builder.Property(p => p.UserId).HasColumnName("UserId").IsRequired();
        builder.Property(p => p.Token).HasColumnName("Token").IsRequired().HasMaxLength(500);
        builder.Property(p => p.ExpiresAt).HasColumnName("ExpiresAt").IsRequired();
        builder.Property(p => p.IsUsed).HasColumnName("IsUsed").HasDefaultValue(false);
        builder.Property(p => p.CreatedAt).HasColumnName("CreatedAt").IsRequired();
        builder.HasIndex(p => p.Token).IsUnique();
        builder.HasIndex(p => p.UserId);
    }
}
