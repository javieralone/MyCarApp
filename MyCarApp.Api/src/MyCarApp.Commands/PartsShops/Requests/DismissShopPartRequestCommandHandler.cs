using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.PartsShops.Requests;

public class DismissShopPartRequestCommandHandler
    : IRequestHandler<DismissShopPartRequestCommand, bool>
{
    private readonly IPartsShopRepository _partsShopRepository;

    public DismissShopPartRequestCommandHandler(IPartsShopRepository partsShopRepository)
    {
        _partsShopRepository = partsShopRepository;
    }

    public async Task<bool> Handle(
        DismissShopPartRequestCommand request, CancellationToken cancellationToken)
    {
        PartsShop? shop = await _partsShopRepository.GetByUserIdAsync(request.UserId, cancellationToken);
        if (shop is null)
            return false;

        IReadOnlyList<PartRequest> available = await _partsShopRepository.GetAvailableRequestsAsync(
            shop.Id,
            shop.GetSupportedBrandList(),
            shop.GetSupportedCategoryList(),
            cancellationToken);
        if (!available.Any(item => item.Id == request.RequestId))
            return false;

        await _partsShopRepository.DismissRequestAsync(shop.Id, request.RequestId, cancellationToken);
        return true;
    }
}
