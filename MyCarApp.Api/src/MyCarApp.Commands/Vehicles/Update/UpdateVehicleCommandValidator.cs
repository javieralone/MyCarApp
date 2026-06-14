using FluentValidation;

namespace MyCarApp.Commands.Vehicles.Update;

public class UpdateVehicleCommandValidator : AbstractValidator<UpdateVehicleCommand>
{
    public UpdateVehicleCommandValidator()
    {
        RuleFor(x => x.Request.Brand)
            .NotEmpty().WithMessage("Brand is required.")
            .MaximumLength(100).WithMessage("Brand must not exceed 100 characters.");

        RuleFor(x => x.Request.Model)
            .NotEmpty().WithMessage("Model is required.")
            .MaximumLength(100).WithMessage("Model must not exceed 100 characters.");

        RuleFor(x => x.Request.LicensePlate)
            .NotEmpty().WithMessage("License plate is required.")
            .MaximumLength(20).WithMessage("License plate must not exceed 20 characters.");

        RuleFor(x => x.Request.Alias)
            .MaximumLength(100).WithMessage("Alias must not exceed 100 characters.")
            .When(x => x.Request.Alias is not null);

        RuleFor(x => x.Request.Year)
            .InclusiveBetween(0, DateTime.UtcNow.Year + 1)
            .WithMessage($"Year must be between 0 and {DateTime.UtcNow.Year + 1}.")
            .When(x => x.Request.Year != 0);

        RuleFor(x => x.Request.Mileage)
            .GreaterThanOrEqualTo(0).WithMessage("Mileage must be zero or greater.");

        RuleFor(x => x.Request.Type)
            .IsInEnum().WithMessage("Invalid vehicle type.");
    }
}
