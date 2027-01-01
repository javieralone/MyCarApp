using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Workshops.Services;

public class SaveMyWorkshopServicesCommandHandler
    : IRequestHandler<SaveMyWorkshopServicesCommand, IReadOnlyList<ServiceType>>
{
    private readonly IWorkshopRepository _workshopRepository;

    public SaveMyWorkshopServicesCommandHandler(IWorkshopRepository workshopRepository)
    {
        _workshopRepository = workshopRepository;
    }

    public async Task<IReadOnlyList<ServiceType>> Handle(
        SaveMyWorkshopServicesCommand request, CancellationToken cancellationToken)
    {
        Workshop? workshop = await _workshopRepository.GetByOwnerUserIdAsync(
            request.UserId, cancellationToken);
        if (workshop is null)
            throw new KeyNotFoundException($"Workshop for user {request.UserId} not found.");

        ServiceType[] services = request.Services.Distinct().OrderBy(service => service).ToArray();
        workshop.SupportedServices = services.Length == 0
            ? null
            : string.Join(',', services);
        workshop.LastModificationTime = DateTime.UtcNow;
        await _workshopRepository.UpdateAsync(workshop, cancellationToken);
        return services;
    }
}
