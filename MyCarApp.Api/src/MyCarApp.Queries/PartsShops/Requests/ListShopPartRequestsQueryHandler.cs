using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Queries.PartsShops.Requests;

public class ListShopPartRequestsQueryHandler
    : IRequestHandler<ListShopPartRequestsQuery, IReadOnlyList<ShopPartRequestSummaryResponse>>
{
    private readonly IPartsShopRepository _partsShopRepository;

    public ListShopPartRequestsQueryHandler(IPartsShopRepository partsShopRepository)
    {
        _partsShopRepository = partsShopRepository;
    }

    public async Task<IReadOnlyList<ShopPartRequestSummaryResponse>> Handle(
        ListShopPartRequestsQuery request, CancellationToken cancellationToken)
    {
        PartsShop? shop = await _partsShopRepository.GetByUserIdAsync(request.UserId, cancellationToken);
        if (shop is null)
            return [];

        IReadOnlyList<PartRequest> requests = await _partsShopRepository.GetAvailableRequestsAsync(
            shop.Id,
            shop.GetSupportedBrandList(),
            shop.GetSupportedCategoryList(),
            cancellationToken);
        return requests.Select(partRequest => new ShopPartRequestSummaryResponse(
            partRequest.Id,
            partRequest.Title,
            partRequest.Category,
            partRequest.Description,
            partRequest.PhotoUrl,
            partRequest.CreationTime,
            partRequest.VehicleBrand,
            partRequest.VehicleModel,
            partRequest.Year)).ToArray();
    }
}
