using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Interfaces;
using VehicleTransfer = MyCarApp.Domain.Entities.Transfer;

namespace MyCarApp.Commands.Vehicles.Transfer;

public class TransferVehicleCommandHandler : IRequestHandler<TransferVehicleCommand, bool>
{
    private readonly IVehicleRepository _vehicleRepository;
    private readonly ITransferRepository _transferRepository;
    private readonly INotificationRepository _notificationRepository;
    private readonly IUserRepository _userRepository;

    public TransferVehicleCommandHandler(
        IVehicleRepository vehicleRepository,
        ITransferRepository transferRepository,
        INotificationRepository notificationRepository,
        IUserRepository userRepository)
    {
        _vehicleRepository = vehicleRepository;
        _transferRepository = transferRepository;
        _notificationRepository = notificationRepository;
        _userRepository = userRepository;
    }

    public async Task<bool> Handle(TransferVehicleCommand request, CancellationToken cancellationToken)
    {
        Vehicle? vehicle = await _vehicleRepository.GetByIdAsync(
            request.VehicleId, request.UserId, cancellationToken);

        if (vehicle is null)
        {
            throw new KeyNotFoundException($"Vehicle {request.VehicleId} not found.");
        }

        if (vehicle.Status != VehicleStatus.Available)
            throw new InvalidOperationException("Only an available vehicle can be transferred.");

        if (!string.Equals(vehicle.LicensePlate, request.Request.LicensePlate, StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException("License plate does not match the vehicle.");
        }


        User? targetUser = await _userRepository.GetByIdAsync(request.Request.TargetUserId, cancellationToken);

        if (targetUser is null)
        {
            throw new KeyNotFoundException($"User {request.Request.TargetUserId} not found.");
        }

        VehicleTransfer transfer = VehicleTransfer.Create(
            vehicleId: vehicle.Id,
            fromUserId: request.UserId,
            toUserId: request.Request.TargetUserId,
            licensePlate: vehicle.LicensePlate);

        await _transferRepository.AddAsync(transfer, cancellationToken);

        vehicle.SetInTransfer();
        await _vehicleRepository.UpdateAsync(vehicle, cancellationToken);

        User? fromUser = await _userRepository.GetByIdAsync(request.UserId, cancellationToken);
        string fromUserName = fromUser?.Name ?? request.UserId.ToString();

        Notification notification = Notification.Create(
            userId: request.Request.TargetUserId,
            title: "Vehicle Transfer Request",
            message: $"User: {fromUserName} wants to transfer their vehicle ({vehicle.LicensePlate}) to you. Do you accept?",
            type: "transfer",
            relatedVehicleId: vehicle.Id,
            relatedTransferId: transfer.Id);

        await _notificationRepository.AddAsync(notification, cancellationToken);

        return true;
    }
}
