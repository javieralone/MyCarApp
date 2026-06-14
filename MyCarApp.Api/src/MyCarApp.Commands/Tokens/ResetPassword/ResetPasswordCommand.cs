using MediatR;

namespace MyCarApp.Commands.Tokens.ResetPassword;

public record ResetPasswordCommand(string Token, string NewPassword) : IRequest;
