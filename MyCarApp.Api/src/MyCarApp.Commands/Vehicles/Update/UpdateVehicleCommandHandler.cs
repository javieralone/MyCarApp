using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Exceptions;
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
            throw new KeyNotFoundException($"Vehicle with id '{command.VehicleId}' was not found.");

        bool duplicatePlate = await _vehicleRepository.ExistsByLicensePlateForOtherVehicleAsync(
            command.Request.LicensePlate, command.UserId, command.VehicleId, cancellationToken);

        if (duplicatePlate)
            throw new DuplicateLicensePlateException();

        vehicle.Update(
            command.Request.Brand,
            command.Request.Model,
            command.Request.LicensePlate,
            command.Request.Alias,
            vehicle.Photo,
            command.Request.Year,
            command.Request.Mileage,
            command.Request.Type
        );

        await _vehicleRepository.UpdateAsync(vehicle, cancellationToken);

        return new UpdateVehicleCommandResponse(
            Guid: vehicle.Id,
            Brand: vehicle.Brand,
            Model: vehicle.Model,
            Year: vehicle.Year,
            Mileage: vehicle.Mileage,
            Alias: vehicle.Alias,
            LastUpdate: vehicle.LastModificationTime?.ToString("o"),
            LicensePlate: vehicle.LicensePlate,
            Photo: vehicle.Photo,
            Status: vehicle.Status.ToString(),
            Type: vehicle.Type.ToString(),
            NextAppointment: null
        );
    }
}
