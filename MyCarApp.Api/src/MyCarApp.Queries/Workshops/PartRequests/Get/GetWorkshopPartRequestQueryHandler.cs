using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Queries.Workshops.PartRequests.Get;

public class GetWorkshopPartRequestQueryHandler
    : IRequestHandler<GetWorkshopPartRequestQuery, WorkshopPartRequestDetailsResponse?>
{
    private readonly IWorkshopRepository _workshopRepository;
    private readonly IPartRequestRepository _partRequestRepository;

    public GetWorkshopPartRequestQueryHandler(
        IWorkshopRepository workshopRepository,
        IPartRequestRepository partRequestRepository)
    {
        _workshopRepository = workshopRepository;
        _partRequestRepository = partRequestRepository;
    }

    public async Task<WorkshopPartRequestDetailsResponse?> Handle(
        GetWorkshopPartRequestQuery request, CancellationToken cancellationToken)
    {
        Workshop? workshop = await _workshopRepository.GetByOwnerUserIdAsync(
            request.UserId, cancellationToken);
        if (workshop is null)
            return null;

        PartRequest? partRequest = await _partRequestRepository.GetByIdForWorkshopAsync(
            workshop.Id, request.VehicleId, request.PartRequestId, cancellationToken);
        if (partRequest is null)
            return null;

        IReadOnlyList<PartOffer> offers =
            await _partRequestRepository.GetOffersByRequestAsync(partRequest.Id, cancellationToken);
        IReadOnlyList<WorkshopPartOfferSummaryResponse> summaries = offers
            .Where(offer => offer.PartsShop is not null)
            .GroupBy(offer => new { offer.PartsShopId, ShopName = offer.PartsShop!.Name, offer.Quality })
            .Select(group => new WorkshopPartOfferSummaryResponse(
                group.Key.PartsShopId,
                group.Key.ShopName,
                group.Key.Quality,
                group.Min(offer => offer.Price),
                group.Where(offer => offer.Price == group.Min(item => item.Price))
                    .Select(offer => offer.Brand)
                    .FirstOrDefault()))
            .OrderBy(offer => offer.Price)
            .ToArray();

        return new WorkshopPartRequestDetailsResponse(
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
            partRequest.TransmissionType,
            summaries);
    }
}
