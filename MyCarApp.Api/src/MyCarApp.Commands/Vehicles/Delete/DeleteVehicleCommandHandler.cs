using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Vehicles.Delete;

public class DeleteVehicleCommandHandler : IRequestHandler<DeleteVehicleCommand>
{
    private readonly IVehicleRepository _vehicleRepository;

    public DeleteVehicleCommandHandler(IVehicleRepository vehicleRepository)
    {
        _vehicleRepository = vehicleRepository;
    }

    public async Task Handle(DeleteVehicleCommand command, CancellationToken cancellationToken)
    {
        Vehicle? vehicle = await _vehicleRepository.GetByIdAsync(command.VehicleId, command.UserId, cancellationToken);

        if (vehicle is null)
        {
            throw new KeyNotFoundException($"Vehicle with id '{command.VehicleId}' was not found.");
        }

        vehicle.Delete();

        await _vehicleRepository.UpdateAsync(vehicle, cancellationToken);
    }
}
