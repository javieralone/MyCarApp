using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Queries.Workshops.Services;

public class GetMyWorkshopServicesQueryHandler
    : IRequestHandler<GetMyWorkshopServicesQuery, IReadOnlyList<ServiceType>?>
{
    private readonly IWorkshopRepository _workshopRepository;

    public GetMyWorkshopServicesQueryHandler(IWorkshopRepository workshopRepository)
    {
        _workshopRepository = workshopRepository;
    }

    public async Task<IReadOnlyList<ServiceType>?> Handle(
        GetMyWorkshopServicesQuery request, CancellationToken cancellationToken)
    {
        Workshop? workshop = await _workshopRepository.GetByOwnerUserIdAsync(
            request.UserId, cancellationToken);
        if (workshop is null)
            return null;

        if (string.IsNullOrWhiteSpace(workshop.SupportedServices))
            return [];

        return workshop.SupportedServices
            .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Select(value => Enum.TryParse(value, true, out ServiceType service) ? service : (ServiceType?)null)
            .Where(service => service.HasValue && Enum.IsDefined(typeof(ServiceType), service.Value))
            .Select(service => service!.Value)
            .Distinct()
            .ToArray();
    }
}
