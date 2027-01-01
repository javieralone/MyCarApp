using FluentValidation;

namespace MyCarApp.Commands.Workshops.Services;

public class SaveMyWorkshopServicesCommandValidator : AbstractValidator<SaveMyWorkshopServicesCommand>
{
    public SaveMyWorkshopServicesCommandValidator()
    {
        RuleFor(command => command.Services).NotNull();
        RuleForEach(command => command.Services).IsInEnum();
        RuleFor(command => command.Services)
            .Must(services => services is null || services.Distinct().Count() == services.Count)
            .WithMessage("Services cannot contain duplicates.");
    }
}
