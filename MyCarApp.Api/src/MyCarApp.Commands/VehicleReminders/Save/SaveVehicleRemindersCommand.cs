using MediatR;

namespace MyCarApp.Commands.VehicleReminders.Save;

public record SaveVehicleRemindersCommand(Guid VehicleId, Guid UserId, SaveVehicleRemindersCommandRequest Request)
    : IRequest<SaveVehicleRemindersCommandResponse>;
