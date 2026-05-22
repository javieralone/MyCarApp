using MediatR;

namespace MyCarApp.Commands.Transfers.Reject;

public record RejectTransferCommand(Guid TransferId, Guid UserId) : IRequest<bool>;
