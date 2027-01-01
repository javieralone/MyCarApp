using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Queries.PartsShops.Requests;

public class GetShopPartRequestQueryHandler
    : IRequestHandler<GetShopPartRequestQuery, ShopPartRequestDetailsResponse?>
{
    private readonly IPartsShopRepository _partsShopRepository;

    public GetShopPartRequestQueryHandler(IPartsShopRepository partsShopRepository)
    {
        _partsShopRepository = partsShopRepository;
    }

    public async Task<ShopPartRequestDetailsResponse?> Handle(
        GetShopPartRequestQuery request, CancellationToken cancellationToken)
    {
        PartsShop? shop = await _partsShopRepository.GetByUserIdAsync(request.UserId, cancellationToken);
        if (shop is null)
            return null;

        IReadOnlyList<PartRequest> available = await _partsShopRepository.GetAvailableRequestsAsync(
            shop.Id,
            shop.GetSupportedBrandList(),
            shop.GetSupportedCategoryList(),
            cancellationToken);
        PartRequest? partRequest = available.FirstOrDefault(item => item.Id == request.RequestId);
        return partRequest is null
            ? null
            : new ShopPartRequestDetailsResponse(
                partRequest.Id,
                partRequest.Title,
                partRequest.Category,
                partRequest.Description,
                partRequest.PhotoUrl,
                partRequest.CreationTime,
                partRequest.VehicleBrand,
                partRequest.VehicleModel,
                partRequest.ChassisNumber,
                partRequest.EngineNumber,
                partRequest.Year,
                partRequest.FuelType,
                partRequest.TransmissionType);
    }
}
