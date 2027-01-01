using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Queries.PartsShops.Profile;

public class GetPartsShopProfileQueryHandler
    : IRequestHandler<GetPartsShopProfileQuery, ShopProfileResponse?>
{
    private readonly IPartsShopRepository _partsShopRepository;

    public GetPartsShopProfileQueryHandler(IPartsShopRepository partsShopRepository)
    {
        _partsShopRepository = partsShopRepository;
    }

    public async Task<ShopProfileResponse?> Handle(
        GetPartsShopProfileQuery request, CancellationToken cancellationToken)
    {
        PartsShop? shop = await _partsShopRepository.GetByUserIdAsync(request.UserId, cancellationToken);
        return shop is null
            ? null
            : new ShopProfileResponse(
                shop.Id,
                shop.Name,
                shop.Address,
                shop.PhoneNumber,
                shop.Email,
                shop.GetSupportedBrandList(),
                shop.GetSupportedCategoryList());
    }
}
