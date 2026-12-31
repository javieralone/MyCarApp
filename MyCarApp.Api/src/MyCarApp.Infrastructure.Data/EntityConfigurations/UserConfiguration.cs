using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Infrastructure.Data.EntityConfigurations;

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.ToTable("Users");
        builder.HasKey(u => u.Id);
        builder.Property(u => u.Id).HasColumnName("Id").ValueGeneratedNever();
        builder.Property(u => u.Name).HasColumnName("Name").IsRequired().HasMaxLength(200);
        builder.Property(u => u.Email).HasColumnName("Email").IsRequired().HasMaxLength(200);
        builder.Property(u => u.Password).HasColumnName("Password").IsRequired().HasMaxLength(500);
        builder.Property(u => u.PhoneNumber).HasColumnName("PhoneNumber").HasMaxLength(30);
        builder.Property(u => u.UserType).HasColumnName("UserType").HasConversion<string>()
            .HasMaxLength(30).HasDefaultValue(UserType.Customer);
        builder.Property(u => u.PreferredLanguage).HasColumnName("PreferredLanguage")
            .IsRequired().HasMaxLength(5).HasDefaultValue("en");
        builder.Property(u => u.DarkMode).HasColumnName("DarkMode")
            .IsRequired().HasDefaultValue(false);
        builder.Property(u => u.IsDeleted).HasColumnName("IsDeleted").HasDefaultValue(false);
        builder.HasIndex(u => new { u.Email, u.UserType }).IsUnique();
    }
}
