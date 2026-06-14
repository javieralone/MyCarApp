namespace MyCarApp.Commands.Appointments.Create;

public record CreateAppointmentCommandResponse(
    Guid Id,
    Guid VehicleId,
    Guid WorkshopId,
    DateOnly AppointmentDate,
    string TimeSlot,
    string ServiceType,
    string Status
);
