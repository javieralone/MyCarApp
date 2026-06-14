using FluentValidation;

namespace MyCarApp.Commands.VehicleDetails.Save;

public class SaveVehicleDetailsCommandValidator : AbstractValidator<SaveVehicleDetailsCommand>
{
    public SaveVehicleDetailsCommandValidator()
    {
        RuleFor(x => x.VehicleId).NotEmpty();
        RuleFor(x => x.Request.ChasisNumber).MaximumLength(100).When(x => x.Request.ChasisNumber is not null);
        RuleFor(x => x.Request.EngineNumber).MaximumLength(100).When(x => x.Request.EngineNumber is not null);
        RuleFor(x => x.Request.OilType).IsInEnum().When(x => x.Request.OilType is not null);
        RuleFor(x => x.Request.OilSAE).MaximumLength(20).When(x => x.Request.OilSAE is not null);
        RuleFor(x => x.Request.AirPressure).MaximumLength(20).When(x => x.Request.AirPressure is not null);
        RuleFor(x => x.Request.FuelType).MaximumLength(50).When(x => x.Request.FuelType is not null);
        RuleFor(x => x.Request.TransmissionType).MaximumLength(50).When(x => x.Request.TransmissionType is not null);
        RuleFor(x => x.Request.AcRefrigerantCode).MaximumLength(50).When(x => x.Request.AcRefrigerantCode is not null);
    }
}
