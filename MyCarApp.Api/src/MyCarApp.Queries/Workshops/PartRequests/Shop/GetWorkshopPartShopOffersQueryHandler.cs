using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Queries.Workshops.PartRequests.Shop;

public class GetWorkshopPartShopOffersQueryHandler
    : IRequestHandler<GetWorkshopPartShopOffersQuery, WorkshopPartShopOffersResponse?>
{
    private readonly IWorkshopRepository _workshopRepository;
    private readonly IPartRequestRepository _partRequestRepository;

    public GetWorkshopPartShopOffersQueryHandler(
        IWorkshopRepository workshopRepository,
        IPartRequestRepository partRequestRepository)
    {
        _workshopRepository = workshopRepository;
        _partRequestRepository = partRequestRepository;
    }

    public async Task<WorkshopPartShopOffersResponse?> Handle(
        GetWorkshopPartShopOffersQuery request, CancellationToken cancellationToken)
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
            await _partRequestRepository.GetOffersByRequestAndShopAsync(
                partRequest.Id, request.PartsShopId, cancellationToken);
        PartsShop? shop = offers.FirstOrDefault()?.PartsShop;
        if (shop is null)
            return null;

        return new WorkshopPartShopOffersResponse(
            shop.Name,
            shop.Address,
            shop.PhoneNumber,
            shop.Email,
            partRequest.Title,
            offers.Select(offer => new WorkshopPartShopOfferResponse(
                offer.Quality, offer.Price, offer.Brand)).ToArray());
    }
}
