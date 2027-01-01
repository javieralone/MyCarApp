using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Workshops.Vehicles.DeleteRepair;

public class DeleteWorkshopRepairCommandHandler
    : IRequestHandler<DeleteWorkshopRepairCommand, bool>
{
    private readonly IWorkshopRepository _workshopRepository;
    private readonly IWorkshopVehicleEntryRepository _entryRepository;
    private readonly IRepairRepository _repairRepository;
    private readonly IPhotoStorageService _photoStorageService;

    public DeleteWorkshopRepairCommandHandler(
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

    public async Task<bool> Handle(
        DeleteWorkshopRepairCommand request,
        CancellationToken cancellationToken)
    {
        var workshop = await _workshopRepository.GetByOwnerUserIdAsync(
            request.UserId, cancellationToken);
        if (workshop is null)
            return false;

        var entry = await _entryRepository.GetByWorkshopAndVehicleIdAsync(
            workshop.Id, request.VehicleId, cancellationToken);
        if (entry is null)
            return false;

        Repair? repair = await _repairRepository.GetDraftByIdAsync(
            request.RepairId, request.VehicleId, workshop.Id, cancellationToken);
        if (repair is null)
            return false;

        string? invoiceFileName = GetStoredFileName(repair.InvoiceImageUrl);
        if (invoiceFileName is not null)
        {
            await _photoStorageService.DeleteAsync(
                invoiceFileName, request.VehicleId, cancellationToken);
        }

        repair.DeleteDraft();
        await _repairRepository.UpdateAsync(repair, cancellationToken);
        return true;
    }

    private static string? GetStoredFileName(string? imageUrl)
    {
        if (string.IsNullOrWhiteSpace(imageUrl))
            return null;

        string path = Uri.TryCreate(imageUrl, UriKind.Absolute, out Uri? uri)
            ? uri.AbsolutePath
            : imageUrl;
        string fileName = Path.GetFileName(Uri.UnescapeDataString(path));
        return string.IsNullOrWhiteSpace(fileName) ? null : fileName;
    }
}
