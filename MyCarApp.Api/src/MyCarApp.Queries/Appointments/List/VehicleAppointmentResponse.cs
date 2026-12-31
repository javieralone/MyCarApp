namespace MyCarApp.Queries.Appointments.List;

public record VehicleAppointmentResponse(
    Guid Id,
    Guid WorkshopId,
    string WorkshopName,
    DateOnly AppointmentDate,
    string TimeSlot,
    string ServiceType,
    string Status,
    string? Notes,
    DateTime? EstimatedCompletionDate
);
