using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Commands.Appointments.Create;

public class CreateAppointmentCommandRequest
{
    public Guid VehicleId { get; set; }
    public DateOnly AppointmentDate { get; set; }
    public string TimeSlot { get; set; } = string.Empty;
    public ServiceType ServiceType { get; set; }
    public string? Notes { get; set; }
}
