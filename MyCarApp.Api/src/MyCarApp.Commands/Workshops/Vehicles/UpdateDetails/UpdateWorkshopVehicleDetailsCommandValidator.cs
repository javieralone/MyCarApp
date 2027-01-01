using FluentValidation;

namespace MyCarApp.Commands.Workshops.Vehicles.UpdateDetails;

public class UpdateWorkshopVehicleDetailsCommandValidator
    : AbstractValidator<UpdateWorkshopVehicleDetailsCommand>
{
    public UpdateWorkshopVehicleDetailsCommandValidator()
    {
        RuleFor(command => command.VehicleId).NotEmpty();
        RuleFor(command => command.Year)
            .InclusiveBetween(0, DateTime.UtcNow.Year + 1);
        RuleFor(command => command.Mileage).GreaterThanOrEqualTo(0);
        RuleFor(command => command.ChasisNumber).MaximumLength(100);
        RuleFor(command => command.EngineNumber).MaximumLength(100);
        RuleFor(command => command.OilType).IsInEnum().When(command => command.OilType.HasValue);
        RuleFor(command => command.OilSAE).MaximumLength(20);
        RuleFor(command => command.AirPressure).MaximumLength(20);
        RuleFor(command => command.FuelType).MaximumLength(50);
        RuleFor(command => command.TransmissionType).MaximumLength(50);
        RuleFor(command => command.AcRefrigerantCode).MaximumLength(50);
    }
}
