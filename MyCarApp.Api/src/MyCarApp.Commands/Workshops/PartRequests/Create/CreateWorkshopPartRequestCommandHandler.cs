using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using VehicleDetailsEntity = MyCarApp.Domain.Entities.VehicleDetails;

namespace MyCarApp.Commands.Workshops.PartRequests.Create;

public class CreateWorkshopPartRequestCommandHandler
    : IRequestHandler<CreateWorkshopPartRequestCommand, WorkshopPartRequestResponse?>
{
    private readonly IWorkshopRepository _workshopRepository;
    private readonly IWorkshopVehicleEntryRepository _entryRepository;
    private readonly IVehicleDetailsRepository _vehicleDetailsRepository;
    private readonly IPartRequestRepository _partRequestRepository;
    private readonly IPhotoStorageService _photoStorageService;

    public CreateWorkshopPartRequestCommandHandler(
        IWorkshopRepository workshopRepository,
        IWorkshopVehicleEntryRepository entryRepository,
        IVehicleDetailsRepository vehicleDetailsRepository,
        IPartRequestRepository partRequestRepository,
        IPhotoStorageService photoStorageService)
    {
        _workshopRepository = workshopRepository;
        _entryRepository = entryRepository;
        _vehicleDetailsRepository = vehicleDetailsRepository;
        _partRequestRepository = partRequestRepository;
        _photoStorageService = photoStorageService;
    }

    public async Task<WorkshopPartRequestResponse?> Handle(
        CreateWorkshopPartRequestCommand request, CancellationToken cancellationToken)
    {
        Workshop? workshop = await _workshopRepository.GetByOwnerUserIdAsync(
            request.UserId, cancellationToken);
        if (workshop is null)
            return null;

        WorkshopVehicleEntry? entry = await _entryRepository.GetByWorkshopAndVehicleIdAsync(
            workshop.Id, request.VehicleId, cancellationToken);
        if (entry?.Vehicle is null)
            return null;

        VehicleDetailsEntity? details = await _vehicleDetailsRepository.GetByVehicleIdAsync(
            request.VehicleId, cancellationToken);
        PartRequest partRequest = PartRequest.Create(
            workshop.Id, entry.Vehicle, details, request.Category, request.Title, request.Description);

        string? storedFileName = null;
        if (request.Photo is not null && request.PhotoContentType is not null)
        {
            string extension = request.PhotoContentType switch
            {
                "image/jpeg" => ".jpg",
                "image/png" => ".png",
                "image/webp" => ".webp",
                _ => throw new InvalidOperationException("Unsupported part request image type."),
            };
            storedFileName = $"{partRequest.Id}{extension}";
            partRequest.PhotoUrl = await _photoStorageService.SaveAsync(
                request.Photo, storedFileName, request.VehicleId, cancellationToken);
        }

        try
        {
            await _partRequestRepository.AddAsync(partRequest, cancellationToken);
        }
        catch
        {
            if (storedFileName is not null)
                await _photoStorageService.DeleteAsync(
                    storedFileName, request.VehicleId, cancellationToken);
            throw;
        }

        return new WorkshopPartRequestResponse(
            partRequest.Id,
            partRequest.Title,
            partRequest.Category,
            partRequest.Description,
            partRequest.PhotoUrl,
            partRequest.CreationTime);
    }
}
