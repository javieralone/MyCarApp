using FluentValidation;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Commands.Vehicles.Create;

public class CreateVehicleCommandValidator : AbstractValidator<CreateVehicleCommand>
{
    public CreateVehicleCommandValidator()
    {
        RuleFor(x => x.Request.Brand).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Request.Model).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Request.LicensePlate).NotEmpty().MaximumLength(20);
        RuleFor(x => x.Request.Alias).MaximumLength(100).When(x => x.Request.Alias is not null);
        RuleFor(x => x.Request.Year).InclusiveBetween(1886, 2100).When(x => x.Request.Year > 0);
        RuleFor(x => x.Request.Mileage).GreaterThanOrEqualTo(0);
        RuleFor(x => x.Request.Type).IsInEnum();
    }
}
