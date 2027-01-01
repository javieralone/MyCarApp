using MyCarApp.Domain.Entities;

namespace MyCarApp.Domain.Interfaces;

public interface IPartRequestRepository
{
    Task<IReadOnlyList<PartRequest>> GetByWorkshopAndVehicleAsync(
        Guid workshopId, Guid vehicleId, CancellationToken ct);
    Task<PartRequest?> GetByIdForWorkshopAsync(
        Guid workshopId, Guid vehicleId, Guid requestId, CancellationToken ct);
    Task<IReadOnlyList<PartOffer>> GetOffersByRequestAsync(Guid requestId, CancellationToken ct);
    Task<IReadOnlyList<PartOffer>> GetOffersByRequestAndShopAsync(
        Guid requestId, Guid partsShopId, CancellationToken ct);
    Task AddAsync(PartRequest request, CancellationToken ct);
    Task UpdateAsync(PartRequest request, CancellationToken ct);
}
