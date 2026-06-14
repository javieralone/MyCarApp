using MediatR;

namespace MyCarApp.Commands.Tokens.ForgotPassword;

public record ForgotPasswordCommand(string Email) : IRequest;
