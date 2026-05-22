using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Vehicles.Update;

public class UpdateVehicleCommandHandler : IRequestHandler<UpdateVehicleCommand, UpdateVehicleCommandResponse>
{
    private readonly IVehicleRepository _vehicleRepository;

    public UpdateVehicleCommandHandler(IVehicleRepository vehicleRepository)
    {
        _vehicleRepository = vehicleRepository;
    }

    public async Task<UpdateVehicleCommandResponse> Handle(UpdateVehicleCommand command, CancellationToken cancellationToken)
    {
        Vehicle? vehicle = await _vehicleRepository.GetByIdAsync(command.VehicleId, command.UserId, cancellationToken);

        if (vehicle is null)
        {
            throw new KeyNotFoundException($"Vehicle with id '{command.VehicleId}' was not found.");
        }

        vehicle.Update(
            command.Request.Brand,
            command.Request.Model,
            command.Request.LicensePlate,
            command.Request.Alias,
            command.Request.Photo,
            command.Request.Year,
            command.Request.Mileage
        );

        await _vehicleRepository.UpdateAsync(vehicle, cancellationToken);

        return new UpdateVehicleCommandResponse(
            Guid: vehicle.Id,
            Brand: vehicle.Brand,
            Model: vehicle.Model,
            Year: vehicle.Year,
            Mileage: vehicle.Mileage,
            Alias: vehicle.Alias,
            LastUpdate: vehicle.LastModificationTime?.ToString("o") ?? string.Empty,
            LicensePlate: vehicle.LicensePlate,
            Photo: vehicle.Photo,
            Status: "available",
            NextAppointment: null
        );
    }
}
