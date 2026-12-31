using FluentValidation;

namespace MyCarApp.Commands.Users.Profile;

public class UpdateMyProfileCommandValidator : AbstractValidator<UpdateMyProfileCommand>
{
    public UpdateMyProfileCommandValidator()
    {
        RuleFor(command => command.Name)
            .Must(name => !string.IsNullOrWhiteSpace(name))
            .WithMessage("Name is required.")
            .MaximumLength(200);
        RuleFor(command => command.PhoneNumber)
            .MaximumLength(30);
        RuleFor(command => command.PreferredLanguage)
            .Must(language => language is null
                || language.Equals("en", StringComparison.OrdinalIgnoreCase)
                || language.Equals("es", StringComparison.OrdinalIgnoreCase))
            .WithMessage("Preferred language must be 'en' or 'es'.");
    }
}
