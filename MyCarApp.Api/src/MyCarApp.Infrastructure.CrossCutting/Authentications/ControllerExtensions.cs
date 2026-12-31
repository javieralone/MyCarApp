using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace MyCarApp.Infrastructure.CrossCutting.Authentications;

public static class ControllerExtensions
{
    public static string GetBearerToken(this ControllerBase controller)
    {
        string header = controller.Request.Headers["Authorization"];
        if (header != null)
        {
            string[] parts = header.Split(' ');
            if (parts.Length == 2)
                return parts[1];
        }

        return null;
    }

    public static UserLogged GetUserLogged(this ClaimsPrincipal principal)
    {
        string? name = principal.GetClaims<string>(Claims.Name).FirstOrDefault();
        string? email = principal.GetClaims<string>(Claims.Email).FirstOrDefault();
        string? securityStamp = principal.GetClaims<string>(Claims.SecurityStamp).FirstOrDefault();
        string? role = principal.GetClaims<string>(Claims.Role).FirstOrDefault();
        string? tenantId = principal.GetClaims<string>(Claims.TenantId).FirstOrDefault();
        string? jti = principal.GetClaims<string>(Claims.Jti).FirstOrDefault();
        string? tokenValidityKey = principal.GetClaims<string>(Claims.TokenValidityKey).FirstOrDefault();
        string? userIdentifier = principal.FindFirst(Claims.UserIdentifier)?.Value;
        string? tokenType = principal.GetClaims<string>(Claims.TokenType).FirstOrDefault();
        string? ngUserPersonId = principal.GetClaims<string>(Claims.NgUserPersonId).FirstOrDefault();
        string? nbf = principal.GetClaims<string>(Claims.Nbf).FirstOrDefault();
        string? exp = principal.GetClaims<string>(Claims.Exp).FirstOrDefault();
        string? iss = principal.GetClaims<string>(Claims.Iss).FirstOrDefault();
        string? aud = principal.GetClaims<string>(Claims.Aud).FirstOrDefault();

        return new UserLogged
        {
            Aud = aud,
            Email = email,
            Exp = string.IsNullOrEmpty(exp) ? 0 : long.Parse(exp),
            Iss = iss,
            Jti = jti,
            Name = name,
            Nbf = string.IsNullOrEmpty(nbf) ? 0 : long.Parse(nbf),
            NgUserPersonId = string.IsNullOrEmpty(ngUserPersonId) ? 0 : long.Parse(ngUserPersonId),
            Role = role,
            SecurityStamp = securityStamp,
            TenantId = tenantId,
            TokenType = tokenType,
            TokenValidityKey = tokenValidityKey,
            UserIdentifier = Guid.TryParse(userIdentifier, out Guid parsedUserIdentifier)
                ? parsedUserIdentifier
                : null
        };
    }

    public static T GetClaim<T>(this ClaimsPrincipal principal, string name)
    {
        return principal.GetClaims<T>(name).FirstOrDefault();
    }

    public static T[] GetClaims<T>(this ClaimsPrincipal principal, string name)
    {
        return principal.Claims.Where(c => c.Type == name)
            .Select(c => (T)Convert.ChangeType(c.Value, typeof(T)))
            .ToArray();
    }

    public static bool HasRole(this ClaimsPrincipal principal, string name)
    {
        return principal.Claims.Any(c => c.Type == ClaimTypes.Role && c.Value == name);
    }

    public static string GetPrimaryRole(this ClaimsPrincipal principal)
        => principal.Claims.Where(c => c.Type == ClaimTypes.Role).Select(c => c.Value).FirstOrDefault();

    public static string GetEmail(this ClaimsPrincipal principal)
        => principal.GetClaims<string>("http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress").FirstOrDefault();
}
