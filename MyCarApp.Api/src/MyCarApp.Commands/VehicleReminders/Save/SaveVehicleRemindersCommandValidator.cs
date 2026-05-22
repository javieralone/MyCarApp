using FluentValidation;

namespace MyCarApp.Commands.VehicleReminders.Save;

public class SaveVehicleRemindersCommandValidator : AbstractValidator<SaveVehicleRemindersCommand>
{
    public SaveVehicleRemindersCommandValidator()
    {
        RuleFor(x => x.VehicleId).NotEmpty();
        RuleFor(x => x.Request.OilServiceInterval).GreaterThan(0);
        RuleFor(x => x.Request.VehicleInspectionInterval).GreaterThan(0);
        RuleFor(x => x.Request.UpdateMileageIntervalReminder).GreaterThan(0);
    }
}
