using FluentValidation;

namespace MyCarApp.Commands.Transfers.Reject;

public class RejectTransferCommandValidator : AbstractValidator<RejectTransferCommand>
{
    public RejectTransferCommandValidator()
    {
        RuleFor(x => x.TransferId).NotEmpty();
        RuleFor(x => x.UserId).NotEmpty();
    }
}
