using MyCarApp.Infrastructure.CrossCutting.Authentications;
using System;
using System.Security.Claims;
using Xunit;

namespace MyCarApp.Tests.Unit;

public class ControllerExtensionsShould
{
    [Fact]
    public void ParseUserIdentifierAsGuid()
    {
        Guid userId = Guid.NewGuid();
        ClaimsPrincipal principal = new(new ClaimsIdentity(
            new[] { new Claim(ClaimTypes.NameIdentifier, userId.ToString()) }));

        UserLogged user = principal.GetUserLogged();

        Assert.Equal(userId, user.UserIdentifier);
    }

    [Fact]
    public void LeaveUserIdentifierNullWhenClaimIsMissing()
    {
        ClaimsPrincipal principal = new(new ClaimsIdentity());

        UserLogged user = principal.GetUserLogged();

        Assert.Null(user.UserIdentifier);
    }
}
