using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyCarApp.Domain.Entities;

namespace MyCarApp.Infrastructure.Data.EntityConfigurations;

public class PartsShopConfiguration : IEntityTypeConfiguration<PartsShop>
{
    public void Configure(EntityTypeBuilder<PartsShop> builder)
    {
        builder.ToTable("PartsShops");
        builder.HasKey(shop => shop.Id);
        builder.Property(shop => shop.Id).ValueGeneratedNever();
        builder.Property(shop => shop.Name).IsRequired().HasMaxLength(200);
        builder.Property(shop => shop.Address).IsRequired().HasMaxLength(500);
        builder.Property(shop => shop.PhoneNumber).IsRequired().HasMaxLength(50);
        builder.Property(shop => shop.Email).IsRequired().HasMaxLength(200);
        builder.Property(shop => shop.SupportedBrands).IsRequired().HasMaxLength(2000);
        builder.Property(shop => shop.SupportedCategories).IsRequired().HasMaxLength(1000);
        builder.Property(shop => shop.CreationTime);
        builder.Property(shop => shop.LastModificationTime);
        builder.Property(shop => shop.IsDeleted).HasDefaultValue(false);
        builder.HasIndex(shop => shop.UserId).IsUnique();
        builder.HasOne<User>().WithMany().HasForeignKey(shop => shop.UserId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
