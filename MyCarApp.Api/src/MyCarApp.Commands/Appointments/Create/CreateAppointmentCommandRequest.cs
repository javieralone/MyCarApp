namespace MyCarApp.Commands.Appointments.Create;

public class CreateAppointmentCommandRequest
{
    public Guid VehicleId { get; set; }
    public DateTime AppointmentDate { get; set; }
    public string TimeSlot { get; set; } = string.Empty;
    public string ServiceType { get; set; } = string.Empty;
    public string? Notes { get; set; }
}
