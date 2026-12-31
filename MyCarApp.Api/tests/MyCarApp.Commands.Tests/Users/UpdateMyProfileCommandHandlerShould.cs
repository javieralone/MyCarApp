using MyCarApp.Commands.Users.Profile;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Interfaces;
using NSubstitute;
using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Xunit;

namespace MyCarApp.Commands.Tests.Users;

public class UpdateMyProfileCommandHandlerShould
{
    private readonly IUserRepository _userRepository = Substitute.For<IUserRepository>();

    [Fact]
    public async Task UpdateNameAndOptionalPhoneNumber()
    {
        User user = CreateUser();
        _userRepository.GetByIdAsync(user.Id, Arg.Any<CancellationToken>()).Returns(user);
        _userRepository.UpdateAsync(user, Arg.Any<CancellationToken>()).Returns(Task.CompletedTask);
        UpdateMyProfileCommandHandler handler = new(_userRepository);

        UpdateMyProfileCommandResponse response = await handler.Handle(
            new UpdateMyProfileCommand(
                user.Id,
                "  Updated Name  ",
                "  +54 11 1234 5678  ",
                "es",
                true),
            CancellationToken.None);

        Assert.Equal("Updated Name", response.Name);
        Assert.Equal("+54 11 1234 5678", response.PhoneNumber);
        Assert.Equal("es", response.PreferredLanguage);
        Assert.True(response.DarkMode);
        Assert.Equal(user.Email, response.Email);
        await _userRepository.Received(1).UpdateAsync(
            Arg.Is<User>(updated =>
                updated.Name == "Updated Name"
                && updated.PhoneNumber == "+54 11 1234 5678"
                && updated.PreferredLanguage == "es"
                && updated.DarkMode),
            Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task ClearPhoneNumberWhenOmitted()
    {
        User user = CreateUser();
        user.PhoneNumber = "+54 11 1234 5678";
        user.PreferredLanguage = "es";
        user.DarkMode = true;
        _userRepository.GetByIdAsync(user.Id, Arg.Any<CancellationToken>()).Returns(user);
        UpdateMyProfileCommandHandler handler = new(_userRepository);

        UpdateMyProfileCommandResponse response = await handler.Handle(
            new UpdateMyProfileCommand(user.Id, "Updated Name", "  "),
            CancellationToken.None);

        Assert.Null(response.PhoneNumber);
        Assert.Equal("es", response.PreferredLanguage);
        Assert.True(response.DarkMode);
        await _userRepository.Received(1).UpdateAsync(
            Arg.Is<User>(updated => updated.PhoneNumber == null),
            Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task RejectUnsupportedPreferredLanguages()
    {
        UpdateMyProfileCommandValidator validator = new();

        FluentValidation.Results.ValidationResult result = await validator.ValidateAsync(
            new UpdateMyProfileCommand(Guid.NewGuid(), "Updated Name", null, "fr", false));

        Assert.Contains(result.Errors, error => error.PropertyName == nameof(UpdateMyProfileCommand.PreferredLanguage));
    }

    [Fact]
    public async Task RejectUpdatesForUnknownUsers()
    {
        Guid userId = Guid.NewGuid();
        _userRepository.GetByIdAsync(userId, Arg.Any<CancellationToken>()).Returns((User?)null);
        UpdateMyProfileCommandHandler handler = new(_userRepository);

        await Assert.ThrowsAsync<KeyNotFoundException>(() =>
            handler.Handle(new UpdateMyProfileCommand(userId, "Updated Name", null), CancellationToken.None));

        await _userRepository.DidNotReceive().UpdateAsync(Arg.Any<User>(), Arg.Any<CancellationToken>());
    }

    private static User CreateUser() => new()
    {
        Name = "Existing Name",
        Email = "user@example.com",
        Password = "hashed-password",
        UserType = UserType.Customer
    };
}
