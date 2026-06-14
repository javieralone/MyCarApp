using MyCarApp.Domain.Entities.Abstractions;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Domain.Entities;

public class RepairAppointment : EntityBase
{
    public Guid UserId { get; set; }  
    public Guid VehicleId { get; set; }
    public Guid WorkshopId { get; set; }
    public DateTime AppointmentDate { get; set; }
    public string TimeSlot { get; set; } = string.Empty;
    public string ServiceType { get; set; } = string.Empty;
    public string Status { get; set; } = VehicleStatus.InRepair.ToString();
    public string? Notes { get; set; }
    public DateTime? EstimatedCompletionDate { get; set; }

    private RepairAppointment() { }

    public static RepairAppointment Create(Guid userId, Guid vehicleId, Guid workshopId,
        DateTime appointmentDate, string timeSlot, string serviceType, string? notes)
    {
        RepairAppointment appointment = new();
        appointment.Id = Guid.NewGuid();
        appointment.UserId = userId;
        appointment.VehicleId = vehicleId;
        appointment.WorkshopId = workshopId;
        appointment.AppointmentDate = appointmentDate;
        appointment.TimeSlot = timeSlot;
        appointment.ServiceType = serviceType;
        appointment.Status = "pending";
        appointment.Notes = notes;
        appointment.CreationTime = DateTime.UtcNow;
        appointment.IsDeleted = false;
        return appointment;
    }
}
