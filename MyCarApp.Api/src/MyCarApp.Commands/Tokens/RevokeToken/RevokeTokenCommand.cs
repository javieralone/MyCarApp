using MediatR;

namespace MyCarApp.Commands.Tokens.RevokeToken;

public record RevokeTokenCommand(string Token) : IRequest;
