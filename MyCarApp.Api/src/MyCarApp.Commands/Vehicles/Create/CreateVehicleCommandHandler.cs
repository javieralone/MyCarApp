using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Vehicles.Create;

public class CreateVehicleCommandHandler : IRequestHandler<CreateVehicleCommand, CreateVehicleCommandResponse>
{
    private readonly IVehicleRepository _vehicleRepository;

    public CreateVehicleCommandHandler(IVehicleRepository vehicleRepository)
    {
        _vehicleRepository = vehicleRepository;
    }

    public async Task<CreateVehicleCommandResponse> Handle(CreateVehicleCommand request, CancellationToken cancellationToken)
    {
        Vehicle vehicle = Vehicle.Create(
            request.UserId,
            request.Request.Brand,
            request.Request.Model,
            request.Request.LicensePlate,
            request.Request.Alias,
            request.Request.Photo,
            request.Request.Year,
            request.Request.Mileage
        );

        await _vehicleRepository.AddAsync(vehicle, cancellationToken);

        return new CreateVehicleCommandResponse(
            Guid: vehicle.Id,
            Brand: vehicle.Brand,
            Model: vehicle.Model,
            Year: vehicle.Year,
            Mileage: vehicle.Mileage,
            Alias: vehicle.Alias,
            LastUpdate: null,
            LicensePlate: vehicle.LicensePlate,
            Photo: vehicle.Photo,
            Status: "available",
            NextAppointment: null
        );
    }
}
