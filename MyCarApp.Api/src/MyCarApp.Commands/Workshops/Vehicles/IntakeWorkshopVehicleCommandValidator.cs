using FluentValidation;

namespace MyCarApp.Commands.Workshops.Vehicles;

public class IntakeWorkshopVehicleCommandValidator : AbstractValidator<IntakeWorkshopVehicleCommand>
{
    public IntakeWorkshopVehicleCommandValidator()
    {
        RuleFor(command => command.LicensePlate).NotEmpty().MaximumLength(20);
    }
}
