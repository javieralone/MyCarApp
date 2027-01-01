using MyCarApp.Commands.PartsShops.Offers;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Interfaces;
using NSubstitute;
using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Xunit;

namespace MyCarApp.Commands.Tests.PartsShops;

public class CreateShopPartOffersCommandHandlerShould
{
    [Fact]
    public async Task SaveMultipleQualityOffersWithTheirBrand()
    {
        Guid userId = Guid.NewGuid();
        PartsShop shop = new()
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            SupportedBrands = "Ford",
            SupportedCategories = "Brakes",
        };
        Vehicle vehicle = Vehicle.Create(
            userId, "Ford", "Focus", "ABC123", null, 2020, 10000, VehicleType.Car);
        PartRequest request = PartRequest.Create(
            Guid.NewGuid(), vehicle, null, PartRequestCategory.Brakes, "Brake pads", null);
        IPartsShopRepository repository = Substitute.For<IPartsShopRepository>();
        repository.GetByUserIdAsync(userId, Arg.Any<CancellationToken>()).Returns(shop);
        repository.GetAvailableRequestsAsync(
                shop.Id,
                Arg.Any<IReadOnlyList<string>>(),
                Arg.Any<IReadOnlyList<PartRequestCategory>>(),
                Arg.Any<CancellationToken>())
            .Returns(new[] { request });

        CreateShopPartOffersCommandHandler handler = new(repository);
        bool created = await handler.Handle(
            new CreateShopPartOffersCommand(
                userId,
                request.Id,
                new[]
                {
                    new CreateShopPartOfferInput(PartQuality.Original, 25000m, "Brembo"),
                    new CreateShopPartOfferInput(PartQuality.Alternative, 12000m, null),
                }),
            CancellationToken.None);

        Assert.True(created);
        await repository.Received(1).AddOffersAsync(
            Arg.Is<IReadOnlyList<PartOffer>>(offers =>
                offers.Count == 2
                && offers[0].Quality == PartQuality.Original
                && offers[0].Price == 25000m
                && offers[0].Brand == "Brembo"
                && offers[0].PartsShopId == shop.Id
                && offers[0].PartRequestId == request.Id
                && offers[1].Quality == PartQuality.Alternative
                && offers[1].Price == 12000m
                && offers[1].Brand == null),
            Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task RejectOffersWithInvalidPricesOrRepeatedQualities()
    {
        IPartsShopRepository repository = Substitute.For<IPartsShopRepository>();
        CreateShopPartOffersCommandHandler handler = new(repository);

        bool zeroPriceCreated = await handler.Handle(
            new CreateShopPartOffersCommand(
                Guid.NewGuid(),
                Guid.NewGuid(),
                new[] { new CreateShopPartOfferInput(PartQuality.Original, 0m, null) }),
            CancellationToken.None);
        bool duplicateQualityCreated = await handler.Handle(
            new CreateShopPartOffersCommand(
                Guid.NewGuid(),
                Guid.NewGuid(),
                new[]
                {
                    new CreateShopPartOfferInput(PartQuality.Original, 100m, null),
                    new CreateShopPartOfferInput(PartQuality.Original, 200m, null),
                }),
            CancellationToken.None);

        Assert.False(zeroPriceCreated);
        Assert.False(duplicateQualityCreated);
        await repository.DidNotReceive().AddOffersAsync(
            Arg.Any<IReadOnlyList<PartOffer>>(), Arg.Any<CancellationToken>());
    }
}
