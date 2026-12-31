using MediatR;
using MyCarApp.Commands.Tokens.Models;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Commands.Tokens;

public record LoginCommand(
    string User,
    string Password,
    UserType UserType = UserType.Customer) : IRequest<LoginCommandResponse>;
