using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Transfers.Accept;

public class AcceptTransferCommandHandler : IRequestHandler<AcceptTransferCommand, bool>
{
    private readonly ITransferRepository _transferRepository;
    private readonly IVehicleRepository _vehicleRepository;

    public AcceptTransferCommandHandler(
        ITransferRepository transferRepository,
        IVehicleRepository vehicleRepository)
    {
        _transferRepository = transferRepository;
        _vehicleRepository = vehicleRepository;
    }

    public async Task<bool> Handle(AcceptTransferCommand request, CancellationToken cancellationToken)
    {
        Transfer? transfer = await _transferRepository.GetByIdAsync(request.TransferId, cancellationToken);

        if (transfer is null)
        {
            throw new KeyNotFoundException($"Transfer {request.TransferId} not found.");
        }

        if (!Guid.Equals(transfer.ToUserId, request.UserId))
        {
            throw new UnauthorizedAccessException("You are not the recipient of this transfer.");
        }

        if (!string.Equals(transfer.Status, TransferStatus.Pending, StringComparison.Ordinal))
        {
            throw new InvalidOperationException("This transfer is no longer pending.");
        }

        if (!string.Equals(transfer.LicensePlate, request.Request.LicensePlate, StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException("License plate does not match the transfer.");
        }

        Vehicle? vehicle = await _vehicleRepository.GetByIdAsync(
            transfer.VehicleId, transfer.FromUserId, cancellationToken);

        if (vehicle is null)
        {
            throw new KeyNotFoundException($"Vehicle {transfer.VehicleId} not found.");
        }

        vehicle.Transfer(transfer.ToUserId);
        await _vehicleRepository.UpdateAsync(vehicle, cancellationToken);

        transfer.Accept();
        await _transferRepository.UpdateAsync(transfer, cancellationToken);

        return true;
    }
}
