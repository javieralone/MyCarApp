using MediatR;

namespace MyCarApp.Commands.Transfers.Cancel;

public record CancelTransferCommand(Guid TransferId, Guid UserId) : IRequest<bool>;
