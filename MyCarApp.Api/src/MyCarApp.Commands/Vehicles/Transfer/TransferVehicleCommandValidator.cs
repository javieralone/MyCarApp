using FluentValidation;

namespace MyCarApp.Commands.Vehicles.Transfer;

public class TransferVehicleCommandValidator : AbstractValidator<TransferVehicleCommand>
{
    public TransferVehicleCommandValidator()
    {
        RuleFor(x => x.VehicleId).NotEmpty();
        RuleFor(x => x.Request.TargetUserId).NotEmpty();
        RuleFor(x => x.Request.TargetUserId).NotEqual(x => x.UserId);
        RuleFor(x => x.Request.LicensePlate).NotEmpty().MaximumLength(20);
    }
}
