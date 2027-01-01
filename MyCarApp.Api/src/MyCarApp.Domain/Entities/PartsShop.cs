using MyCarApp.Domain.Entities.Abstractions;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Domain.Entities;

public class PartsShop : EntityBase
{
    public Guid UserId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string SupportedBrands { get; set; } = string.Empty;
    public string SupportedCategories { get; set; } = string.Empty;
    public ICollection<PartOffer> Offers { get; set; } = new List<PartOffer>();
    public ICollection<PartsShopRequestDismissal> DismissedRequests { get; set; } = new List<PartsShopRequestDismissal>();

    public IReadOnlyList<string> GetSupportedBrandList() =>
        SupportedBrands.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToArray();

    public IReadOnlyList<PartRequestCategory> GetSupportedCategoryList() =>
        SupportedCategories.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Select(value => Enum.TryParse(value, out PartRequestCategory category) ? category : (PartRequestCategory?)null)
            .Where(category => category.HasValue)
            .Select(category => category!.Value)
            .Distinct()
            .ToArray();
}
