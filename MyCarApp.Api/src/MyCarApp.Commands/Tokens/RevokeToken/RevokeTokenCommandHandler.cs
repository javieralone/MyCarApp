using MediatR;
using MyCarApp.Domain.Exceptions;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Tokens.RevokeToken;

public class RevokeTokenCommandHandler : IRequestHandler<RevokeTokenCommand>
{
    private readonly IRefreshTokenRepository _refreshTokenRepository;

    public RevokeTokenCommandHandler(IRefreshTokenRepository refreshTokenRepository)
    {
        _refreshTokenRepository = refreshTokenRepository;
    }

    public async Task Handle(RevokeTokenCommand request, CancellationToken cancellationToken)
    {
        Domain.Entities.RefreshToken? token = await _refreshTokenRepository.GetByTokenAsync(request.Token, cancellationToken);

        if (token is null || !token.IsActive)
            throw new InvalidRefreshTokenException();

        await _refreshTokenRepository.RevokeAsync(token, cancellationToken);
    }
}
