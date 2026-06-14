using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Queries.Vehicles.List;

public class ListVehiclesQueryHandler : IRequestHandler<ListVehiclesQuery, IEnumerable<VehicleResponse>>
{
    private readonly IVehicleRepository _vehicleRepository;
    private readonly ITransferRepository _transferRepository;

    public ListVehiclesQueryHandler(IVehicleRepository vehicleRepository, ITransferRepository transferRepository)
    {
        _vehicleRepository = vehicleRepository;
        _transferRepository = transferRepository;
    }

    public async Task<IEnumerable<VehicleResponse>> Handle(ListVehiclesQuery request, CancellationToken cancellationToken)
    {
        IEnumerable<Vehicle> vehicles = await _vehicleRepository.GetAllByUserIdAsync(request.UserId, cancellationToken);
        List<Vehicle> vehicleList = vehicles.ToList();

        IEnumerable<Transfer> pendingTransfers = await _transferRepository.GetPendingByVehicleIdsAsync(
            vehicleList.Select(v => v.Id), cancellationToken);

        Dictionary<Guid, Guid> pendingTransferByVehicleId = pendingTransfers
            .ToDictionary(t => t.VehicleId, t => t.Id);

        return vehicleList.Select(v => new VehicleResponse(
            Guid: v.Id,
            Brand: v.Brand,
            Model: v.Model,
            Year: v.Year,
            Mileage: v.Mileage,
            Alias: v.Alias,
            LastUpdate: null,
            LicensePlate: v.LicensePlate,
            Photo: v.Photo,
            Status: v.Status.ToString(),
            Type: v.Type.ToString(),
            NextAppointment: null,
            PendingTransferId: pendingTransferByVehicleId.TryGetValue(v.Id, out Guid transferId) ? transferId : null
        ));
    }
}
