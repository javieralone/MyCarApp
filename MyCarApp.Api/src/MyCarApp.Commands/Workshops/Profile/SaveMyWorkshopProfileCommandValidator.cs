using FluentValidation;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Commands.Workshops.Profile;

public class SaveMyWorkshopProfileCommandValidator : AbstractValidator<SaveMyWorkshopProfileCommand>
{
    public SaveMyWorkshopProfileCommandValidator()
    {
        RuleFor(command => command.Name).NotEmpty().MaximumLength(200);
        RuleFor(command => command.Address).NotEmpty().MaximumLength(500);
        RuleFor(command => command.PhoneNumber).NotEmpty().MaximumLength(50);
        RuleFor(command => command.Latitude).InclusiveBetween(-90, 90);
        RuleFor(command => command.Longitude).InclusiveBetween(-180, 180);
        RuleForEach(command => command.Features).IsInEnum();
    }
}
