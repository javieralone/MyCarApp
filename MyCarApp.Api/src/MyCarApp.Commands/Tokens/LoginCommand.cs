using MediatR;
using MyCarApp.Commands.Tokens.Models;

namespace MyCarApp.Commands.Tokens;

public record LoginCommand(string User, string Password) : IRequest<LoginCommandResponse>;
