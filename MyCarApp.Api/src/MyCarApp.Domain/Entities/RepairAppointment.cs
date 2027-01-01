using MyCarApp.Domain.Entities.Abstractions;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Domain.Entities;

public class RepairAppointment : EntityBase
{
    public Guid UserId { get; set; }
    public Guid VehicleId { get; set; }
    public Guid WorkshopId { get; set; }
    public DateOnly AppointmentDate { get; set; }
    public string TimeSlot { get; set; } = string.Empty;
    public ServiceType ServiceType { get; set; }
    public AppointmentStatus Status { get; set; }
    public string? Notes { get; set; }
    public DateTime? EstimatedCompletionDate { get; set; }

    private RepairAppointment() { }

    public static RepairAppointment Create(Guid userId, Guid vehicleId, Guid workshopId,
        DateOnly appointmentDate, string timeSlot, ServiceType serviceType, string? notes)
    {
        RepairAppointment appointment = new();
        appointment.Id = Guid.NewGuid();
        appointment.UserId = userId;
        appointment.VehicleId = vehicleId;
        appointment.WorkshopId = workshopId;
        appointment.AppointmentDate = appointmentDate;
        appointment.TimeSlot = timeSlot;
        appointment.ServiceType = serviceType;
        appointment.Status = AppointmentStatus.Scheduled;
        appointment.Notes = notes;
        appointment.CreationTime = DateTime.UtcNow;
        appointment.IsDeleted = false;
        return appointment;
    }

    public void Cancel()
    {
        if (!TryCancel())
            throw new InvalidOperationException("Only scheduled appointments can be cancelled.");
    }

    public bool TryCancel()
    {
        if (Status != AppointmentStatus.Scheduled)
            return false;

        Status = AppointmentStatus.Cancelled;
        LastModificationTime = DateTime.UtcNow;
        return true;
    }

    public bool TryCheckIn()
    {
        if (Status != AppointmentStatus.Scheduled)
            return false;

        Status = AppointmentStatus.CheckedIn;
        LastModificationTime = DateTime.UtcNow;
        return true;
    }
}
