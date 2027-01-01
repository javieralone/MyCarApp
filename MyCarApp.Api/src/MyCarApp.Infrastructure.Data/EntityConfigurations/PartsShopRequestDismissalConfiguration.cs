using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using MyCarApp.Domain.Entities;

namespace MyCarApp.Infrastructure.Data.EntityConfigurations;

public class PartsShopRequestDismissalConfiguration : IEntityTypeConfiguration<PartsShopRequestDismissal>
{
    public void Configure(EntityTypeBuilder<PartsShopRequestDismissal> builder)
    {
        builder.ToTable("PartsShopRequestDismissals");
        builder.HasKey(dismissal => dismissal.Id);
        builder.Property(dismissal => dismissal.Id).ValueGeneratedNever();
        builder.Property(dismissal => dismissal.CreationTime);
        builder.Property(dismissal => dismissal.LastModificationTime);
        builder.Property(dismissal => dismissal.IsDeleted).HasDefaultValue(false);
        builder.HasIndex(dismissal => new { dismissal.PartsShopId, dismissal.PartRequestId }).IsUnique();
        builder.HasOne(dismissal => dismissal.PartsShop).WithMany(shop => shop.DismissedRequests)
            .HasForeignKey(dismissal => dismissal.PartsShopId).OnDelete(DeleteBehavior.Restrict);
        builder.HasOne(dismissal => dismissal.PartRequest).WithMany()
            .HasForeignKey(dismissal => dismissal.PartRequestId).OnDelete(DeleteBehavior.Restrict);
    }
}
