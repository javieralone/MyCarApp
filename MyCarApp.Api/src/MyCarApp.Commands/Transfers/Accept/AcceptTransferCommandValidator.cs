using FluentValidation;

namespace MyCarApp.Commands.Transfers.Accept;

public class AcceptTransferCommandValidator : AbstractValidator<AcceptTransferCommand>
{
    public AcceptTransferCommandValidator()
    {
        RuleFor(x => x.TransferId).NotEmpty();
    }
}
