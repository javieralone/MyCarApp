using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Queries.VehicleReminders.Get;

public class GetVehicleRemindersQueryHandler : IRequestHandler<GetVehicleRemindersQuery, VehicleRemindersResponse?>
{
    private readonly IVehicleRemindersRepository _remindersRepository;
    private readonly IVehicleRepository _vehicleRepository;

    public GetVehicleRemindersQueryHandler(
        IVehicleRemindersRepository remindersRepository,
        IVehicleRepository vehicleRepository)
    {
        _remindersRepository = remindersRepository;
        _vehicleRepository = vehicleRepository;
    }

    public async Task<VehicleRemindersResponse?> Handle(
        GetVehicleRemindersQuery request, CancellationToken cancellationToken)
    {
        Vehicle? vehicle = await _vehicleRepository.GetByIdAsync(request.VehicleId, request.UserId, cancellationToken);
        if (vehicle is null)
        {
            throw new KeyNotFoundException($"Vehicle {request.VehicleId} not found.");
        }

        VehicleReminder? reminder = await _remindersRepository
            .GetByVehicleIdAsync(request.VehicleId, cancellationToken);

        if (reminder is null)
        {
            return null;
        }

        return new VehicleRemindersResponse(
            Id: reminder.Id,
            VehicleId: reminder.VehicleId,
            OilServiceInterval: reminder.OilServiceInterval,
            VehicleInspectionInterval: reminder.VehicleInspectionInterval,
            UpdateMileageIntervalReminder: reminder.UpdateMileageIntervalReminder);
    }
}
