using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Queries.Vehicles.Get;

public class GetVehicleQueryHandler : IRequestHandler<GetVehicleQuery, VehicleResponse>
{
    private readonly IVehicleRepository _vehicleRepository;
    private readonly ITransferRepository _transferRepository;

    public GetVehicleQueryHandler(IVehicleRepository vehicleRepository, ITransferRepository transferRepository)
    {
        _vehicleRepository = vehicleRepository;
        _transferRepository = transferRepository;
    }

    public async Task<VehicleResponse> Handle(GetVehicleQuery request, CancellationToken cancellationToken)
    {
        Vehicle? vehicle = await _vehicleRepository.GetByIdAsync(request.Id, request.UserId, cancellationToken);

        if (vehicle is null)
        {
            throw new KeyNotFoundException($"Vehicle {request.Id} not found.");
        }

        Transfer? pendingTransfer = await _transferRepository.GetPendingByVehicleIdAsync(vehicle.Id, cancellationToken);

        return new VehicleResponse(
            Guid: vehicle.Id,
            Brand: vehicle.Brand,
            Model: vehicle.Model,
            Year: vehicle.Year,
            Mileage: vehicle.Mileage,
            Alias: vehicle.Alias,
            LastUpdate: null,
            LicensePlate: vehicle.LicensePlate,
            Photo: vehicle.Photo,
            Status: vehicle.Status.ToString(),
            NextAppointment: null,
            PendingTransferId: pendingTransfer?.Id
        );
    }
}
