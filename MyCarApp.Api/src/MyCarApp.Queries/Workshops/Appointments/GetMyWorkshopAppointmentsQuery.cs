using MediatR;

namespace MyCarApp.Queries.Workshops.Appointments;

public record GetMyWorkshopAppointmentsQuery(Guid UserId) : IRequest<IEnumerable<MyWorkshopAppointmentResponse>>;

public record MyWorkshopAppointmentResponse(
    Guid Id,
    string VehicleName,
    string LicensePlate,
    string CustomerName,
    string AppointmentDate,
    string TimeSlot,
    string ServiceType,
    string Status,
    string? Notes);
