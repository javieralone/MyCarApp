using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Interfaces;
using System.Security.Cryptography;

namespace MyCarApp.Commands.Tokens.ForgotPassword;

public class ForgotPasswordCommandHandler : IRequestHandler<ForgotPasswordCommand>
{
    private readonly IUserRepository _userRepository;
    private readonly IPasswordResetTokenRepository _passwordResetTokenRepository;
    private readonly IEmailNotificationRepository _emailNotificationRepository;

    public ForgotPasswordCommandHandler(
        IUserRepository userRepository,
        IPasswordResetTokenRepository passwordResetTokenRepository,
        IEmailNotificationRepository emailNotificationRepository)
    {
        _userRepository = userRepository;
        _passwordResetTokenRepository = passwordResetTokenRepository;
        _emailNotificationRepository = emailNotificationRepository;
    }

    public async Task Handle(ForgotPasswordCommand request, CancellationToken cancellationToken)
    {
        // Always return success — never reveal whether the email exists
        User? user = await _userRepository.GetByEmailAndTypeAsync(
            request.Email, request.UserType, cancellationToken);
        if (user is null)
            return;

        string tokenValue = Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));

        var resetToken = new PasswordResetToken
        {
            Id = Guid.NewGuid(),
            UserId = user.Id,
            Token = tokenValue,
            ExpiresAt = DateTime.UtcNow.AddMinutes(30),
            IsUsed = false,
            CreatedAt = DateTime.UtcNow,
        };

        await _passwordResetTokenRepository.AddAsync(resetToken, cancellationToken);

        string resetLink = $"mycarapp://reset-password?token={Uri.EscapeDataString(tokenValue)}";
        string body = $"Hi {user.Name},\n\nYou requested a password reset. Use the link below to set a new password:\n\n{resetLink}\n\nThis link expires in 30 minutes. If you didn't request this, you can ignore this email.";

        var emailNotification = new EmailNotification
        {
            Id = Guid.NewGuid(),
            To = user.Email,
            Subject = "Reset your MyCarApp password",
            Body = body,
            Type = EmailNotificationType.PasswordReset,
            Status = EmailNotificationStatus.Pending,
            CreatedAt = DateTime.UtcNow,
        };

        await _emailNotificationRepository.AddAsync(emailNotification, cancellationToken);
    }
}
