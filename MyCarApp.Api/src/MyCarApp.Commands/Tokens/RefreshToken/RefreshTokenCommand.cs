using MediatR;
using MyCarApp.Commands.Tokens.RefreshToken.Models;

namespace MyCarApp.Commands.Tokens.RefreshToken;

public record RefreshTokenCommand(string Token) : IRequest<RefreshTokenCommandResponse>;
