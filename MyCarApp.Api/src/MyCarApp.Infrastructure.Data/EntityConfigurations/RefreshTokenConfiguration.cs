using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyCarApp.Domain.Entities;

namespace MyCarApp.Infrastructure.Data.EntityConfigurations;

public class RefreshTokenConfiguration : IEntityTypeConfiguration<RefreshToken>
{
    public void Configure(EntityTypeBuilder<RefreshToken> builder)
    {
        builder.ToTable("RefreshTokens");
        builder.HasKey(r => r.Id);
        builder.Property(r => r.Id).HasColumnName("Id").ValueGeneratedNever();
        builder.Property(r => r.UserId).HasColumnName("UserId").IsRequired();
        builder.Property(r => r.Token).HasColumnName("Token").IsRequired().HasMaxLength(500);
        builder.Property(r => r.ExpiresAt).HasColumnName("ExpiresAt").IsRequired();
        builder.Property(r => r.IsRevoked).HasColumnName("IsRevoked").HasDefaultValue(false);
        builder.Property(r => r.CreatedAt).HasColumnName("CreatedAt").IsRequired();
        builder.HasIndex(r => r.Token).IsUnique();
        builder.HasIndex(r => r.UserId);
    }
}
