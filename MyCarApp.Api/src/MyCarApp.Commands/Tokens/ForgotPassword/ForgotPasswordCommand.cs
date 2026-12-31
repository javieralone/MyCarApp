using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Commands.Tokens.ForgotPassword;

public record ForgotPasswordCommand(string Email, UserType UserType = UserType.Customer) : IRequest;
