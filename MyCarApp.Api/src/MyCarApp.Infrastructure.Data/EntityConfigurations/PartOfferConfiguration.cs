using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyCarApp.Domain.Entities;

namespace MyCarApp.Infrastructure.Data.EntityConfigurations;

public class PartOfferConfiguration : IEntityTypeConfiguration<PartOffer>
{
    public void Configure(EntityTypeBuilder<PartOffer> builder)
    {
        builder.ToTable("PartOffers");
        builder.HasKey(offer => offer.Id);
        builder.Property(offer => offer.Id).ValueGeneratedNever();
        builder.Property(offer => offer.Quality).HasConversion<string>().IsRequired().HasMaxLength(30);
        builder.Property(offer => offer.Price).HasColumnType("decimal(18,2)").IsRequired();
        builder.Property(offer => offer.Brand).HasMaxLength(100);
        builder.Property(offer => offer.CreationTime);
        builder.Property(offer => offer.LastModificationTime);
        builder.Property(offer => offer.IsDeleted).HasDefaultValue(false);
        builder.HasIndex(offer => new { offer.PartRequestId, offer.PartsShopId, offer.Quality, offer.IsDeleted });
        builder.HasOne(offer => offer.PartRequest).WithMany().HasForeignKey(offer => offer.PartRequestId)
            .OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(offer => offer.PartsShop).WithMany(shop => shop.Offers).HasForeignKey(offer => offer.PartsShopId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
