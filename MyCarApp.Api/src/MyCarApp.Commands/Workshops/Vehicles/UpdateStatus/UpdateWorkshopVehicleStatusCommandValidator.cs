using FluentValidation;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Commands.Workshops.Vehicles.UpdateStatus;

public class UpdateWorkshopVehicleStatusCommandValidator
    : AbstractValidator<UpdateWorkshopVehicleStatusCommand>
{
    public UpdateWorkshopVehicleStatusCommandValidator()
    {
        RuleFor(command => command.VehicleId).NotEmpty();
        RuleFor(command => command.Status)
            .Must(status => status is VehicleStatus.InRepair
                or VehicleStatus.ReadyForPickup
                or VehicleStatus.PickedUp)
            .WithMessage("Choose a valid next workshop status.");
    }
}
