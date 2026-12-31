using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Commands.Users.Register;

public record RegisterCommand(
    string Name,
    string Email,
    string Password,
    UserType UserType = UserType.Customer) : IRequest<RegisterCommandResponse>;
