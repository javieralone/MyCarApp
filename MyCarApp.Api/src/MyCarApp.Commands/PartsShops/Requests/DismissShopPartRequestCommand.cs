using MediatR;

namespace MyCarApp.Commands.PartsShops.Requests;

public record DismissShopPartRequestCommand(Guid UserId, Guid RequestId) : IRequest<bool>;
