using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Queries.PartsShops.Profile;

public record GetPartsShopProfileQuery(Guid UserId) : IRequest<ShopProfileResponse?>;

public record ShopProfileResponse(
    Guid Id,
    string Name,
    string Address,
    string PhoneNumber,
    string Email,
    IReadOnlyList<string> SupportedBrands,
    IReadOnlyList<PartRequestCategory> SupportedCategories);
