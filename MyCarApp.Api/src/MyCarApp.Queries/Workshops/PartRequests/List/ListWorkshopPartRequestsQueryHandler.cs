using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Queries.Workshops.PartRequests.List;

public class ListWorkshopPartRequestsQueryHandler
    : IRequestHandler<ListWorkshopPartRequestsQuery, IReadOnlyList<WorkshopPartRequestSummaryResponse>?>
{
    private readonly IWorkshopRepository _workshopRepository;
    private readonly IWorkshopVehicleEntryRepository _entryRepository;
    private readonly IPartRequestRepository _partRequestRepository;

    public ListWorkshopPartRequestsQueryHandler(
        IWorkshopRepository workshopRepository,
        IWorkshopVehicleEntryRepository entryRepository,
        IPartRequestRepository partRequestRepository)
    {
        _workshopRepository = workshopRepository;
        _entryRepository = entryRepository;
        _partRequestRepository = partRequestRepository;
    }

    public async Task<IReadOnlyList<WorkshopPartRequestSummaryResponse>?> Handle(
        ListWorkshopPartRequestsQuery request, CancellationToken cancellationToken)
    {
        Workshop? workshop = await _workshopRepository.GetByOwnerUserIdAsync(
            request.UserId, cancellationToken);
        if (workshop is null)
            return null;

        WorkshopVehicleEntry? entry = await _entryRepository.GetByWorkshopAndVehicleIdAsync(
            workshop.Id, request.VehicleId, cancellationToken);
        if (entry is null)
            return null;

        IReadOnlyList<PartRequest> partRequests =
            await _partRequestRepository.GetByWorkshopAndVehicleAsync(
                workshop.Id, request.VehicleId, cancellationToken);
        return partRequests.Select(partRequest => new WorkshopPartRequestSummaryResponse(
            partRequest.Id,
            partRequest.Title,
            partRequest.Category,
            partRequest.Description,
            partRequest.PhotoUrl,
            partRequest.CreationTime)).ToArray();
    }
}
