using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Workshops.Vehicles;

public class CreateWorkshopRepairCommandHandler
    : IRequestHandler<CreateWorkshopRepairCommand, WorkshopRepairCommandResponse?>
{
    private readonly IWorkshopRepository _workshopRepository;
    private readonly IWorkshopVehicleEntryRepository _entryRepository;
    private readonly IRepairRepository _repairRepository;
    private readonly IPhotoStorageService _photoStorageService;

    public CreateWorkshopRepairCommandHandler(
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
        CreateWorkshopRepairCommand request, CancellationToken cancellationToken)
    {
        var workshop = await _workshopRepository.GetByOwnerUserIdAsync(request.UserId, cancellationToken);
        if (workshop is null)
            return null;

        var entry = await _entryRepository.GetByWorkshopAndVehicleIdAsync(
            workshop.Id, request.VehicleId, cancellationToken);
        if (entry?.Vehicle is null)
            return null;

        var repair = Repair.Create(
            request.VehicleId,
            workshop.Id,
            workshop.Name,
            request.Title.Trim(),
            request.RepairDate,
            request.Description.Trim(),
            request.Cost,
            string.IsNullOrWhiteSpace(request.Notes) ? null : request.Notes.Trim());
        repair.Mileage = request.Mileage;
        repair.IsDraft = true;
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
            storedFileName = $"{repair.Id}{extension}";
            repair.InvoiceImageUrl = await _photoStorageService.SaveAsync(
                request.InvoiceImage, storedFileName, request.VehicleId, cancellationToken);
        }

        try
        {
            await _repairRepository.AddAsync(repair, cancellationToken);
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
