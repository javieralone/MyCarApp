namespace MyCarApp.Commands.Users.Register;

public record RegisterCommandResponse(string AccessToken, string UserId, string Name, string Email);
