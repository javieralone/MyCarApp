using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Queries.Vehicles.Get;

public class GetVehicleQueryHandler : IRequestHandler<GetVehicleQuery, VehicleResponse>
{
    private readonly IVehicleRepository _vehicleRepository;
    private readonly ITransferRepository _transferRepository;
    private readonly IRepairRepository _repairRepository;

    public GetVehicleQueryHandler(
        IVehicleRepository vehicleRepository,
        ITransferRepository transferRepository,
        IRepairRepository repairRepository)
    {
        _vehicleRepository = vehicleRepository;
        _transferRepository = transferRepository;
        _repairRepository = repairRepository;
    }

    public async Task<VehicleResponse> Handle(GetVehicleQuery request, CancellationToken cancellationToken)
    {
        Vehicle? vehicle = await _vehicleRepository.GetByIdAsync(request.Id, request.UserId, cancellationToken);

        if (vehicle is null)
        {
            throw new KeyNotFoundException($"Vehicle {request.Id} not found.");
        }

        Transfer? pendingTransfer = await _transferRepository.GetPendingByVehicleIdAsync(vehicle.Id, cancellationToken);
        DateTime? lastServiceDate = await _repairRepository.GetMostRecentDateByVehicleIdAsync(vehicle.Id, cancellationToken);

        return new VehicleResponse(
            Guid: vehicle.Id,
            Brand: vehicle.Brand,
            Model: vehicle.Model,
            Year: vehicle.Year,
            Mileage: vehicle.Mileage,
            Alias: vehicle.Alias,
            LastUpdate: lastServiceDate?.ToString("o"),
            LicensePlate: vehicle.LicensePlate,
            Photo: vehicle.Photo,
            Status: vehicle.Status.ToString(),
            Type: vehicle.Type.ToString(),
            NextAppointment: null,
            PendingTransferId: pendingTransfer?.Id
        );
    }
}
