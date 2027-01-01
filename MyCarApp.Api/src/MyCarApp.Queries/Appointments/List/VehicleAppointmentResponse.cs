namespace MyCarApp.Queries.Appointments.List;

public record VehicleAppointmentResponse(
    Guid Id,
    Guid WorkshopId,
    string WorkshopName,
    string WorkshopAddress,
    string WorkshopPhone,
    DateOnly AppointmentDate,
    string TimeSlot,
    string ServiceType,
    string Status,
    string? Notes,
    DateTime? EstimatedCompletionDate
);
