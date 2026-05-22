using MediatR;

namespace MyCarApp.Commands.Transfers.Accept;

public record AcceptTransferCommand(Guid TransferId, Guid UserId, AcceptTransferCommandRequest Request)
    : IRequest<bool>;
