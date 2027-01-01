using MediatR;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Workshops.Vehicles.CloseWithoutService;

public class CloseWorkshopVehicleWithoutServiceCommandHandler
    : IRequestHandler<CloseWorkshopVehicleWithoutServiceCommand, WorkshopVehicleEntryUpdateResult>
{
    private readonly IWorkshopRepository _workshopRepository;
    private readonly IWorkshopVehicleEntryRepository _entryRepository;

    public CloseWorkshopVehicleWithoutServiceCommandHandler(
        IWorkshopRepository workshopRepository,
        IWorkshopVehicleEntryRepository entryRepository)
    {
        _workshopRepository = workshopRepository;
        _entryRepository = entryRepository;
    }

    public async Task<WorkshopVehicleEntryUpdateResult> Handle(
        CloseWorkshopVehicleWithoutServiceCommand request, CancellationToken cancellationToken)
    {
        var workshop = await _workshopRepository.GetByOwnerUserIdAsync(
            request.UserId, cancellationToken);
        if (workshop is null)
            return WorkshopVehicleEntryUpdateResult.NotFound;

        return await _entryRepository.CloseWithoutServiceAsync(
            workshop.Id, request.VehicleId, cancellationToken);
    }
}
