using MediatR;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Workshops.Vehicles.UpdateStatus;

public class UpdateWorkshopVehicleStatusCommandHandler
    : IRequestHandler<UpdateWorkshopVehicleStatusCommand, WorkshopVehicleEntryUpdateResult>
{
    private readonly IWorkshopRepository _workshopRepository;
    private readonly IWorkshopVehicleEntryRepository _entryRepository;

    public UpdateWorkshopVehicleStatusCommandHandler(
        IWorkshopRepository workshopRepository,
        IWorkshopVehicleEntryRepository entryRepository)
    {
        _workshopRepository = workshopRepository;
        _entryRepository = entryRepository;
    }

    public async Task<WorkshopVehicleEntryUpdateResult> Handle(
        UpdateWorkshopVehicleStatusCommand request, CancellationToken cancellationToken)
    {
        var workshop = await _workshopRepository.GetByOwnerUserIdAsync(
            request.UserId, cancellationToken);
        if (workshop is null)
            return WorkshopVehicleEntryUpdateResult.NotFound;

        return await _entryRepository.TransitionStatusAsync(
            workshop.Id, request.VehicleId, request.Status, cancellationToken);
    }
}
