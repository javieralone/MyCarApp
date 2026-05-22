using FluentValidation;

namespace MyCarApp.Commands.Transfers.Cancel;

public class CancelTransferCommandValidator : AbstractValidator<CancelTransferCommand>
{
    public CancelTransferCommandValidator()
    {
        RuleFor(x => x.TransferId).NotEmpty();
        RuleFor(x => x.UserId).NotEmpty();
    }
}
