using MyCarApp.Commands.Workshops.Profile;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Interfaces;
using NSubstitute;
using System;
using System.Threading;
using System.Threading.Tasks;
using Xunit;

namespace MyCarApp.Commands.Tests.Workshops;

public class SaveMyWorkshopProfileCommandHandlerShould
{
    [Fact]
    public async Task SaveRegisteredEmailAndSelectedFeaturesForANewWorkshop()
    {
        User user = new() { Name = "Owner", Email = "owner@example.com" };
        IUserRepository users = Substitute.For<IUserRepository>();
        IWorkshopRepository workshops = Substitute.For<IWorkshopRepository>();
        users.GetByIdAsync(user.Id, Arg.Any<CancellationToken>()).Returns(user);
        workshops.GetByOwnerUserIdAsync(user.Id, Arg.Any<CancellationToken>())
            .Returns((Workshop?)null);
        workshops.AddAsync(Arg.Any<Workshop>(), Arg.Any<CancellationToken>())
            .Returns(Task.CompletedTask);

        SaveMyWorkshopProfileCommandHandler handler = new(workshops, users);
        SaveMyWorkshopProfileCommandResponse response = await handler.Handle(
            new SaveMyWorkshopProfileCommand(
                user.Id,
                "Northside Auto Repair",
                "1 Main Street",
                "555-0100",
                10,
                20,
                [WorkshopServices.Towing, WorkshopServices.CreditCards],
                VehicleType.Car,
                ["Fiat", "Peugeot"]),
            CancellationToken.None);

        Assert.Equal(user.Email, response.Email);
        Assert.Equal(new[] { "Towing", "CreditCards" }, response.Features);
        Assert.Equal(VehicleType.Car, response.VehicleType);
        Assert.Equal(new[] { "Fiat", "Peugeot" }, response.SupportedBrands);
        await workshops.Received(1).AddAsync(
            Arg.Is<Workshop>(workshop =>
                workshop.Email == user.Email
                && workshop.Features == "Towing,CreditCards"
                && workshop.VehicleType == VehicleType.Car
                && workshop.SupportedBrands == "Fiat,Peugeot"),
            Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task ClearFeaturesWhenAllServicesAreTurnedOff()
    {
        User user = new() { Name = "Owner", Email = "owner@example.com" };
        Workshop workshop = Workshop.Create(
            "Old name", "1 Main Street", "555-0100", "old-contact@example.com", 10, 20, user.Id);
        workshop.Features = "Towing";

        IUserRepository users = Substitute.For<IUserRepository>();
        IWorkshopRepository workshops = Substitute.For<IWorkshopRepository>();
        users.GetByIdAsync(user.Id, Arg.Any<CancellationToken>()).Returns(user);
        workshops.GetByOwnerUserIdAsync(user.Id, Arg.Any<CancellationToken>())
            .Returns(workshop);
        workshops.UpdateAsync(workshop, Arg.Any<CancellationToken>())
            .Returns(Task.CompletedTask);

        SaveMyWorkshopProfileCommandHandler handler = new(workshops, users);
        SaveMyWorkshopProfileCommandResponse response = await handler.Handle(
            new SaveMyWorkshopProfileCommand(
                user.Id, "Workshop", "1 Main Street", "555-0100", 10, 20, []),
            CancellationToken.None);

        Assert.Equal(user.Email, response.Email);
        Assert.Empty(response.Features);
        Assert.Equal(string.Empty, workshop.Features);
        await workshops.Received(1).UpdateAsync(workshop, Arg.Any<CancellationToken>());
    }
}
