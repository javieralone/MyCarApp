using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Queries.Workshops.Search;

public class SearchWorkshopsQueryHandler : IRequestHandler<SearchWorkshopsQuery, IEnumerable<WorkshopResponse>>
{
    private readonly IWorkshopRepository _workshopRepository;

    public SearchWorkshopsQueryHandler(IWorkshopRepository workshopRepository)
    {
        _workshopRepository = workshopRepository;
    }

    public async Task<IEnumerable<WorkshopResponse>> Handle(
        SearchWorkshopsQuery request, CancellationToken cancellationToken)
    {
        IEnumerable<Workshop> workshops = await _workshopRepository
            .SearchAsync(request.Request.ServiceType, cancellationToken);

        return workshops.Select(w => new WorkshopResponse(
            Id: w.Id,
            Name: w.Name,
            Address: w.Address,
            Phone: w.PhoneNumber,
            Rating: 4.5,
            Distance: "N/A",
            IsOpen: true,
            EstimatedWaitTime: "30 min",
            Latitude: w.Latitude,
            Longitude: w.Longitude));
    }
}
