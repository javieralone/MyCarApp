using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.VehicleReminders.Save;

public class SaveVehicleRemindersCommandHandler
    : IRequestHandler<SaveVehicleRemindersCommand, SaveVehicleRemindersCommandResponse>
{
    private readonly IVehicleRemindersRepository _remindersRepository;
    private readonly IVehicleRepository _vehicleRepository;

    public SaveVehicleRemindersCommandHandler(
        IVehicleRemindersRepository remindersRepository,
        IVehicleRepository vehicleRepository)
    {
        _remindersRepository = remindersRepository;
        _vehicleRepository = vehicleRepository;
    }

    public async Task<SaveVehicleRemindersCommandResponse> Handle(
        SaveVehicleRemindersCommand request, CancellationToken cancellationToken)
    {
        Vehicle? vehicle = await _vehicleRepository.GetByIdAsync(request.VehicleId, request.UserId, cancellationToken);
        if (vehicle is null)
        {
            throw new KeyNotFoundException($"Vehicle {request.VehicleId} not found.");
        }

        VehicleReminder? existing = await _remindersRepository
            .GetByVehicleIdAsync(request.VehicleId, cancellationToken);

        if (existing is null)
        {
            VehicleReminder newReminder = VehicleReminder.Create(request.VehicleId);
            newReminder.Update(
                request.Request.OilServiceInterval,
                request.Request.VehicleInspectionInterval,
                request.Request.UpdateMileageIntervalReminder);
            await _remindersRepository.UpsertAsync(newReminder, cancellationToken);
            existing = newReminder;
        }
        else
        {
            existing.Update(
                request.Request.OilServiceInterval,
                request.Request.VehicleInspectionInterval,
                request.Request.UpdateMileageIntervalReminder);
            await _remindersRepository.UpsertAsync(existing, cancellationToken);
        }

        return new SaveVehicleRemindersCommandResponse(
            Id: existing.Id,
            VehicleId: existing.VehicleId,
            OilServiceInterval: existing.OilServiceInterval,
            VehicleInspectionInterval: existing.VehicleInspectionInterval,
            UpdateMileageIntervalReminder: existing.UpdateMileageIntervalReminder);
    }
}
