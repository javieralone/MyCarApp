using Microsoft.Extensions.Options;
using MyCarApp.Commands.Tokens;
using MyCarApp.Commands.Tokens.Models;
using MyCarApp.Commands.Users.Register;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Interfaces;
using NSubstitute;
using System;
using System.Threading;
using System.Threading.Tasks;
using Xunit;

namespace MyCarApp.Commands.Tests.Users;

public class AccountTypeAuthenticationShould
{
    private static readonly IOptions<BearerAuthenticationConfiguration> BearerOptions =
        Options.Create(new BearerAuthenticationConfiguration
        {
            SecurityKey = "test-security-key-at-least-32-chars",
            Issuer = "test-issuer",
            Audience = "test-audience"
        });

    [Fact]
    public async Task AllowTheSameEmailForDifferentAccountTypes()
    {
        IUserRepository users = Substitute.For<IUserRepository>();
        IRefreshTokenRepository refreshTokens = Substitute.For<IRefreshTokenRepository>();
        users.GetByEmailAndTypeAsync(
                "same@example.com", Arg.Any<UserType>(), Arg.Any<CancellationToken>())
            .Returns((User?)null);
        users.AddAsync(Arg.Any<User>(), Arg.Any<CancellationToken>())
            .Returns(Task.CompletedTask);
        refreshTokens.AddAsync(Arg.Any<RefreshToken>(), Arg.Any<CancellationToken>())
            .Returns(Task.CompletedTask);

        RegisterCommandHandler handler = new(users, refreshTokens, BearerOptions);

        RegisterCommandResponse customer = await handler.Handle(
            new RegisterCommand("Customer", "same@example.com", "Password123!", UserType.Customer),
            CancellationToken.None);
        RegisterCommandResponse workshop = await handler.Handle(
            new RegisterCommand("Workshop", "same@example.com", "Password123!", UserType.Workshop),
            CancellationToken.None);

        Assert.Equal("Customer", customer.UserType);
        Assert.Equal("Workshop", workshop.UserType);
        Assert.Equal("en", customer.PreferredLanguage);
        Assert.False(customer.DarkMode);
        await users.Received(1).GetByEmailAndTypeAsync(
            "same@example.com", UserType.Customer, Arg.Any<CancellationToken>());
        await users.Received(1).GetByEmailAndTypeAsync(
            "same@example.com", UserType.Workshop, Arg.Any<CancellationToken>());
        await users.Received(2).AddAsync(Arg.Any<User>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task AuthenticateTheAccountMatchingTheRequestedType()
    {
        IUserRepository users = Substitute.For<IUserRepository>();
        IRefreshTokenRepository refreshTokens = Substitute.For<IRefreshTokenRepository>();
        User workshopAccount = new()
        {
            Name = "Workshop",
            Email = "same@example.com",
            Password = BCrypt.Net.BCrypt.HashPassword("Password123!"),
            UserType = UserType.Workshop
        };
        users.GetByEmailAndTypeAsync(
                "same@example.com", UserType.Workshop, Arg.Any<CancellationToken>())
            .Returns(workshopAccount);
        refreshTokens.AddAsync(Arg.Any<RefreshToken>(), Arg.Any<CancellationToken>())
            .Returns(Task.CompletedTask);

        LoginCommandHandler handler = new(users, refreshTokens, BearerOptions);

        var response = await handler.Handle(
            new LoginCommand("same@example.com", "Password123!", UserType.Workshop),
            CancellationToken.None);

        Assert.Equal("Workshop", response.UserType);
        Assert.Equal("en", response.PreferredLanguage);
        Assert.False(response.DarkMode);
        await users.Received(1).GetByEmailAndTypeAsync(
            "same@example.com", UserType.Workshop, Arg.Any<CancellationToken>());
        await refreshTokens.Received(1).AddAsync(
            Arg.Is<RefreshToken>(token => token.UserId == workshopAccount.Id), Arg.Any<CancellationToken>());
    }
}
