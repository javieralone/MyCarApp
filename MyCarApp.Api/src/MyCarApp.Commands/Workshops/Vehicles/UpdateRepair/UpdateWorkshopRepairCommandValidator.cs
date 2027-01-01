using FluentValidation;

namespace MyCarApp.Commands.Workshops.Vehicles.UpdateRepair;

public class UpdateWorkshopRepairCommandValidator
    : AbstractValidator<UpdateWorkshopRepairCommand>
{
    public UpdateWorkshopRepairCommandValidator()
    {
        RuleFor(command => command.VehicleId).NotEmpty();
        RuleFor(command => command.RepairId).NotEmpty();
        RuleFor(command => command.Title).NotEmpty().MaximumLength(200);
        RuleFor(command => command.RepairDate).NotEmpty();
        RuleFor(command => command.Description).NotEmpty().MaximumLength(500);
        RuleFor(command => command.Mileage).GreaterThanOrEqualTo(0);
        RuleFor(command => command.Cost).GreaterThanOrEqualTo(0);
        RuleFor(command => command.Notes).MaximumLength(1000).When(command => command.Notes is not null);
        RuleFor(command => command.InvoiceImageContentType)
            .Must(contentType => contentType is "image/jpeg" or "image/png" or "image/webp")
            .When(command => command.InvoiceImage is not null);
    }
}
