using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Queries.Workshops.Get;

public class GetWorkshopQueryHandler : IRequestHandler<GetWorkshopQuery, WorkshopDetailResponse>
{
    private readonly IWorkshopRepository _workshopRepository;

    public GetWorkshopQueryHandler(IWorkshopRepository workshopRepository)
    {
        _workshopRepository = workshopRepository;
    }

    public async Task<WorkshopDetailResponse> Handle(GetWorkshopQuery request, CancellationToken cancellationToken)
    {
        Workshop? workshop = await _workshopRepository.GetByIdAsync(request.WorkshopId, cancellationToken);
        if (workshop is null)
        {
            throw new KeyNotFoundException($"Workshop {request.WorkshopId} not found.");
        }

        return new WorkshopDetailResponse(
            Id: workshop.Id,
            Name: workshop.Name,
            Address: workshop.Address,
            Phone: workshop.PhoneNumber,
            Email: workshop.Email,
            Rating: 4.5,
            Distance: "N/A",
            IsOpen: true,
            EstimatedWaitTime: "30 min",
            Latitude: workshop.Latitude,
            Longitude: workshop.Longitude);
    }
}
