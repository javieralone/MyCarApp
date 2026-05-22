using MediatR;

namespace MyCarApp.Commands.Users.Register;

public record RegisterCommand(string Name, string Email, string Password) : IRequest<RegisterCommandResponse>;
