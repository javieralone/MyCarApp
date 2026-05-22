namespace MyCarApp.Infrastructure.CrossCutting.Authentications;

public static class Claims
{
    public static string Name = "name";
    public static string Email = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress";
    public static string SecurityStamp = "AspNet.Identity.SecurityStamp";
    public static string Role = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";
    public static string TenantId = "http://www.aspnetboilerplate.com/identity/claims/tenantId";
    public static string Jti = "jti";
    public static string TokenValidityKey = "token_validity_key";
    public static string UserIdentifier = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier";
    public static string TokenType = "token_type";
    public static string NgUserPersonId = "ng_user_personId";
    public static string Nbf = "nbf";
    public static string Exp = "exp";
    public static string Iss = "iss";
    public static string Aud = "aud";
}
