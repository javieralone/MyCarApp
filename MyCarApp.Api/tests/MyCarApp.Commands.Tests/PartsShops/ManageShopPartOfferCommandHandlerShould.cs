using MyCarApp.Commands.PartsShops.Offers;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Interfaces;
using NSubstitute;
using System;
using System.Threading;
using System.Threading.Tasks;
using Xunit;

namespace MyCarApp.Commands.Tests.PartsShops;

public class ManageShopPartOfferCommandHandlerShould
{
    [Fact]
    public async Task UpdateOnlyPriceAndBrandOnAnOwnedOffer()
    {
        Guid userId = Guid.NewGuid();
        Guid requestId = Guid.NewGuid();
        PartsShop shop = new() { Id = Guid.NewGuid(), UserId = userId };
        PartOffer offer = new()
        {
            Id = Guid.NewGuid(),
            PartsShopId = shop.Id,
            PartRequestId = requestId,
            Quality = PartQuality.Original,
            Price = 20000m,
            Brand = "Old brand",
        };
        IPartsShopRepository repository = Substitute.For<IPartsShopRepository>();
        repository.GetByUserIdAsync(userId, Arg.Any<CancellationToken>()).Returns(shop);
        repository.GetOfferByIdForShopAsync(shop.Id, offer.Id, Arg.Any<CancellationToken>()).Returns(offer);

        UpdateShopPartOfferCommandHandler handler = new(repository);
        bool updated = await handler.Handle(
            new UpdateShopPartOfferCommand(userId, offer.Id, 24000m, " New brand "),
            CancellationToken.None);

        Assert.True(updated);
        Assert.Equal(24000m, offer.Price);
        Assert.Equal("New brand", offer.Brand);
        Assert.Equal(PartQuality.Original, offer.Quality);
        Assert.Equal(requestId, offer.PartRequestId);
        await repository.Received(1).UpdateOfferAsync(offer, Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task SoftDeleteAnOwnedOffer()
    {
        Guid userId = Guid.NewGuid();
        PartsShop shop = new() { Id = Guid.NewGuid(), UserId = userId };
        PartOffer offer = new() { Id = Guid.NewGuid(), PartsShopId = shop.Id };
        IPartsShopRepository repository = Substitute.For<IPartsShopRepository>();
        repository.GetByUserIdAsync(userId, Arg.Any<CancellationToken>()).Returns(shop);
        repository.GetOfferByIdForShopAsync(shop.Id, offer.Id, Arg.Any<CancellationToken>()).Returns(offer);

        DeleteShopPartOfferCommandHandler handler = new(repository);
        bool deleted = await handler.Handle(
            new DeleteShopPartOfferCommand(userId, offer.Id), CancellationToken.None);

        Assert.True(deleted);
        Assert.True(offer.IsDeleted);
        await repository.Received(1).UpdateOfferAsync(offer, Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task NotUpdateAnOfferThatDoesNotBelongToTheShop()
    {
        Guid userId = Guid.NewGuid();
        PartsShop shop = new() { Id = Guid.NewGuid(), UserId = userId };
        IPartsShopRepository repository = Substitute.For<IPartsShopRepository>();
        repository.GetByUserIdAsync(userId, Arg.Any<CancellationToken>()).Returns(shop);
        repository.GetOfferByIdForShopAsync(
                shop.Id, Arg.Any<Guid>(), Arg.Any<CancellationToken>())
            .Returns((PartOffer?)null);

        UpdateShopPartOfferCommandHandler handler = new(repository);
        bool updated = await handler.Handle(
            new UpdateShopPartOfferCommand(userId, Guid.NewGuid(), 100m, "Brand"),
            CancellationToken.None);

        Assert.False(updated);
        await repository.DidNotReceive().UpdateOfferAsync(
            Arg.Any<PartOffer>(), Arg.Any<CancellationToken>());
    }
}
