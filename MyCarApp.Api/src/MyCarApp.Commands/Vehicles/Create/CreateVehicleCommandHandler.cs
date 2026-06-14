using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Exceptions;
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
        bool exists = await _vehicleRepository.ExistsByLicensePlateForUserAsync(
            request.Request.LicensePlate, request.UserId, cancellationToken);

        if (exists)
            throw new DuplicateLicensePlateException();

        Vehicle vehicle = Vehicle.Create(
            request.UserId,
            request.Request.Brand,
            request.Request.Model,
            request.Request.LicensePlate,
            request.Request.Alias,
            request.Request.Year,
            request.Request.Mileage,
            request.Request.Type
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
            Status: vehicle.Status.ToString(),
            Type: vehicle.Type.ToString(),
            NextAppointment: null
        );
    }
}
