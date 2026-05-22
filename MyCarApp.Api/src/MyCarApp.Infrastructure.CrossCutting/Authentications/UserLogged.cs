namespace MyCarApp.Infrastructure.CrossCutting.Authentications;

public class UserLogged
{
    public string? Name { get; set; }
    public string? Email { get; set; }
    public string? SecurityStamp { get; set; }
    public string? Role { get; set; }
    public string? TenantId { get; set; }
    public string? Jti { get; set; }
    public string? TokenValidityKey { get; set; }
    public Guid? UserIdentifier { get; set; }
    public string? TokenType { get; set; }
    public long NgUserPersonId { get; set; }
    public long Nbf { get; set; }
    public long Exp { get; set; }
    public string? Iss { get; set; }
    public string? Aud { get; set; }
}
