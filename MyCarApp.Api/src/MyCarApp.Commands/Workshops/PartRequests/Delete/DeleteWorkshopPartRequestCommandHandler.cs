using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Workshops.PartRequests.Delete;

public class DeleteWorkshopPartRequestCommandHandler
    : IRequestHandler<DeleteWorkshopPartRequestCommand, bool>
{
    private readonly IWorkshopRepository _workshopRepository;
    private readonly IPartRequestRepository _partRequestRepository;
    private readonly IPhotoStorageService _photoStorageService;

    public DeleteWorkshopPartRequestCommandHandler(
        IWorkshopRepository workshopRepository,
        IPartRequestRepository partRequestRepository,
        IPhotoStorageService photoStorageService)
    {
        _workshopRepository = workshopRepository;
        _partRequestRepository = partRequestRepository;
        _photoStorageService = photoStorageService;
    }

    public async Task<bool> Handle(
        DeleteWorkshopPartRequestCommand request, CancellationToken cancellationToken)
    {
        Workshop? workshop = await _workshopRepository.GetByOwnerUserIdAsync(
            request.UserId, cancellationToken);
        if (workshop is null)
            return false;

        PartRequest? partRequest = await _partRequestRepository.GetByIdForWorkshopAsync(
            workshop.Id, request.VehicleId, request.PartRequestId, cancellationToken);
        if (partRequest is null)
            return false;

        string? fileName = GetStoredFileName(partRequest.PhotoUrl);
        if (fileName is not null)
        {
            await _photoStorageService.DeleteAsync(
                fileName, request.VehicleId, cancellationToken);
        }

        partRequest.Delete();
        await _partRequestRepository.UpdateAsync(partRequest, cancellationToken);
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
