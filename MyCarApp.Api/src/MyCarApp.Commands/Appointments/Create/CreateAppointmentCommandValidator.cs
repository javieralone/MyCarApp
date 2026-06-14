using FluentValidation;

namespace MyCarApp.Commands.Appointments.Create;

public class CreateAppointmentCommandValidator : AbstractValidator<CreateAppointmentCommand>
{
    public CreateAppointmentCommandValidator()
    {
        RuleFor(x => x.WorkshopId).NotEmpty();
        RuleFor(x => x.Request.VehicleId).NotEmpty();
        RuleFor(x => x.Request.AppointmentDate).GreaterThanOrEqualTo(DateOnly.FromDateTime(DateTime.UtcNow));
        RuleFor(x => x.Request.TimeSlot).NotEmpty().MaximumLength(5);
        RuleFor(x => x.Request.ServiceType).IsInEnum();
        RuleFor(x => x.Request.Notes).MaximumLength(500).When(x => x.Request.Notes is not null);
    }
}
