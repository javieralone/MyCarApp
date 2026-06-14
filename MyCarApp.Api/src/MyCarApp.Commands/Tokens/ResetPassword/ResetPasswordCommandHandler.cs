using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Exceptions;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.Tokens.ResetPassword;

public class ResetPasswordCommandHandler : IRequestHandler<ResetPasswordCommand>
{
    private readonly IPasswordResetTokenRepository _passwordResetTokenRepository;
    private readonly IUserRepository _userRepository;
    private readonly IRefreshTokenRepository _refreshTokenRepository;

    public ResetPasswordCommandHandler(
        IPasswordResetTokenRepository passwordResetTokenRepository,
        IUserRepository userRepository,
        IRefreshTokenRepository refreshTokenRepository)
    {
        _passwordResetTokenRepository = passwordResetTokenRepository;
        _userRepository = userRepository;
        _refreshTokenRepository = refreshTokenRepository;
    }

    public async Task Handle(ResetPasswordCommand request, CancellationToken cancellationToken)
    {
        PasswordResetToken? resetToken = await _passwordResetTokenRepository.GetByTokenAsync(request.Token, cancellationToken);

        if (resetToken is null || !resetToken.IsValid)
            throw new InvalidPasswordResetTokenException();

        User? user = await _userRepository.GetByIdAsync(resetToken.UserId, cancellationToken);
        if (user is null)
            throw new InvalidPasswordResetTokenException();

        user.Password = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);

        await _passwordResetTokenRepository.MarkAsUsedAsync(resetToken, cancellationToken);
        await _refreshTokenRepository.RevokeAllByUserAsync(user.Id, cancellationToken);
    }
}
