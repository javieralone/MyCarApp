using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Workshops.Vehicles.UpdateRepair;

public class UpdateWorkshopRepairCommandHandler
    : IRequestHandler<UpdateWorkshopRepairCommand, WorkshopRepairCommandResponse?>
{
    private readonly IWorkshopRepository _workshopRepository;
    private readonly IWorkshopVehicleEntryRepository _entryRepository;
    private readonly IRepairRepository _repairRepository;
    private readonly IPhotoStorageService _photoStorageService;

    public UpdateWorkshopRepairCommandHandler(
        IWorkshopRepository workshopRepository,
        IWorkshopVehicleEntryRepository entryRepository,
        IRepairRepository repairRepository,
        IPhotoStorageService photoStorageService)
    {
        _workshopRepository = workshopRepository;
        _entryRepository = entryRepository;
        _repairRepository = repairRepository;
        _photoStorageService = photoStorageService;
    }

    public async Task<WorkshopRepairCommandResponse?> Handle(
        UpdateWorkshopRepairCommand request, CancellationToken cancellationToken)
    {
        var workshop = await _workshopRepository.GetByOwnerUserIdAsync(
            request.UserId, cancellationToken);
        if (workshop is null)
            return null;

        var entry = await _entryRepository.GetByWorkshopAndVehicleIdAsync(
            workshop.Id, request.VehicleId, cancellationToken);
        if (entry is null)
            return null;

        Repair? repair = await _repairRepository.GetDraftByIdAsync(
            request.RepairId, request.VehicleId, workshop.Id, cancellationToken);
        if (repair is null)
            return null;

        repair.UpdateDraft(
            request.Title.Trim(),
            request.RepairDate,
            request.Description.Trim(),
            request.Mileage,
            request.Cost,
            string.IsNullOrWhiteSpace(request.Notes) ? null : request.Notes.Trim());

        string? storedFileName = null;
        if (request.InvoiceImage is not null && request.InvoiceImageContentType is not null)
        {
            string extension = request.InvoiceImageContentType switch
            {
                "image/jpeg" => ".jpg",
                "image/png" => ".png",
                "image/webp" => ".webp",
                _ => throw new InvalidOperationException("Unsupported invoice image type."),
            };
            storedFileName = $"{repair.Id}-{Guid.NewGuid():N}{extension}";
            repair.InvoiceImageUrl = await _photoStorageService.SaveAsync(
                request.InvoiceImage, storedFileName, request.VehicleId, cancellationToken);
        }

        try
        {
            await _repairRepository.UpdateAsync(repair, cancellationToken);
        }
        catch
        {
            if (storedFileName is not null)
                await _photoStorageService.DeleteAsync(storedFileName, request.VehicleId, cancellationToken);
            throw;
        }

        return new WorkshopRepairCommandResponse(
            repair.Id,
            repair.Title,
            repair.RepairDate,
            repair.Description,
            repair.Mileage.GetValueOrDefault(),
            repair.Cost,
            repair.Notes,
            repair.InvoiceImageUrl);
    }
}
