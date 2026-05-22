using FluentValidation;

namespace MyCarApp.Commands.Appointments.Create;

public class CreateAppointmentCommandValidator : AbstractValidator<CreateAppointmentCommand>
{
    public CreateAppointmentCommandValidator()
    {
        RuleFor(x => x.WorkshopId).NotEmpty();
        RuleFor(x => x.Request.VehicleId).NotEmpty();
        RuleFor(x => x.Request.AppointmentDate).GreaterThan(DateTime.UtcNow);
        RuleFor(x => x.Request.TimeSlot).NotEmpty().MaximumLength(20);
        RuleFor(x => x.Request.ServiceType).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Request.Notes).MaximumLength(500).When(x => x.Request.Notes is not null);
    }
}
