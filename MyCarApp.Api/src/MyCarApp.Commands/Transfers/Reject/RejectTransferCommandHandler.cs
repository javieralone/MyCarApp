using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Transfers.Reject;

public class RejectTransferCommandHandler : IRequestHandler<RejectTransferCommand, bool>
{
    private readonly ITransferRepository _transferRepository;
    private readonly IVehicleRepository _vehicleRepository;

    public RejectTransferCommandHandler(
        ITransferRepository transferRepository,
        IVehicleRepository vehicleRepository)
    {
        _transferRepository = transferRepository;
        _vehicleRepository = vehicleRepository;
    }

    public async Task<bool> Handle(RejectTransferCommand request, CancellationToken cancellationToken)
    {
        Transfer? transfer = await _transferRepository.GetByIdAsync(request.TransferId, cancellationToken);

        if (transfer is null)
        {
            throw new KeyNotFoundException($"Transfer {request.TransferId} not found.");
        }

        if (!Guid.Equals(transfer.ToUserId, request.UserId))
        {
            throw new UnauthorizedAccessException("Only the transfer recipient can reject it.");
        }

        if (!string.Equals(transfer.Status, TransferStatus.Pending, StringComparison.Ordinal))
        {
            throw new InvalidOperationException("Only pending transfers can be rejected.");
        }

        Vehicle? vehicle = await _vehicleRepository.GetByIdAsync(
            transfer.VehicleId, transfer.FromUserId, cancellationToken);

        if (vehicle is null)
        {
            throw new KeyNotFoundException($"Vehicle {transfer.VehicleId} not found.");
        }

        transfer.Reject();
        await _transferRepository.UpdateAsync(transfer, cancellationToken);

        vehicle.CancelTransfer();
        await _vehicleRepository.UpdateAsync(vehicle, cancellationToken);

        return true;
    }
}
