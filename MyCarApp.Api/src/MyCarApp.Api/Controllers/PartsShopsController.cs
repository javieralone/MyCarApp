using System.ComponentModel.DataAnnotations;
using System.Net;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyCarApp.Commands.PartsShops.Offers;
using MyCarApp.Commands.PartsShops.Profile;
using MyCarApp.Commands.PartsShops.Requests;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Infrastructure.CrossCutting.Authentications;
using MyCarApp.Queries.PartsShops.Offers;
using MyCarApp.Queries.PartsShops.Profile;
using MyCarApp.Queries.PartsShops.Requests;

namespace MyCarApp.Api.Controllers;

[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/parts-shops")]
[Authorize(Roles = nameof(UserType.Shop))]
public class PartsShopsController : CommonControllerBase
{
    private readonly IMediator _mediator;

    public PartsShopsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("me/profile")]
    [ProducesResponseType(typeof(ShopProfileResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    public async Task<IActionResult> GetMyProfile(CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        ShopProfileResponse? profile = await _mediator.Send(
            new GetPartsShopProfileQuery(userId), cancellationToken);
        return profile is null ? NotFound() : Ok(profile);
    }

    [HttpPut("me/profile")]
    [ProducesResponseType(typeof(PartsShopProfileResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    public async Task<IActionResult> SaveMyProfile(
        [FromBody] SavePartsShopProfileRequest request,
        CancellationToken cancellationToken)
    {
        if (request.SupportedBrands.Count == 0 || request.SupportedCategories.Count == 0)
            return BadRequest("Choose at least one vehicle brand and one part category.");

        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        PartsShopProfileResponse profile = await _mediator.Send(
            new SavePartsShopProfileCommand(
                userId,
                request.Name,
                request.Address,
                request.PhoneNumber,
                request.SupportedBrands,
                request.SupportedCategories),
            cancellationToken);
        return Ok(profile);
    }

    [HttpGet("me/part-requests")]
    [ProducesResponseType(typeof(IReadOnlyList<ShopPartRequestSummaryResponse>), (int)HttpStatusCode.OK)]
    public async Task<IActionResult> GetMyPartRequests(CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        IReadOnlyList<ShopPartRequestSummaryResponse> requests = await _mediator.Send(
            new ListShopPartRequestsQuery(userId), cancellationToken);
        return Ok(requests);
    }

    [HttpGet("me/part-requests/{requestId:guid}")]
    [ProducesResponseType(typeof(ShopPartRequestDetailsResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    public async Task<IActionResult> GetMyPartRequest(
        [FromRoute] Guid requestId,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        ShopPartRequestDetailsResponse? request = await _mediator.Send(
            new GetShopPartRequestQuery(userId, requestId), cancellationToken);
        return request is null ? NotFound() : Ok(request);
    }

    [HttpDelete("me/part-requests/{requestId:guid}")]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    public async Task<IActionResult> DismissPartRequest(
        [FromRoute] Guid requestId,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        bool dismissed = await _mediator.Send(
            new DismissShopPartRequestCommand(userId, requestId), cancellationToken);
        return dismissed ? NoContent() : NotFound();
    }

    [HttpPost("me/part-requests/{requestId:guid}/offers")]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    public async Task<IActionResult> CreateOffers(
        [FromRoute] Guid requestId,
        [FromBody] CreatePartsShopOffersRequest request,
        CancellationToken cancellationToken)
    {
        if (request.Offers.Count == 0
            || request.Offers.Any(offer => offer.Price <= 0)
            || request.Offers.Any(offer => offer.Quality is null)
            || request.Offers.Select(offer => offer.Quality!.Value).Distinct().Count() != request.Offers.Count)
            return BadRequest("Submit one or more offers with a positive price and a unique quality.");

        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        bool created = await _mediator.Send(
            new CreateShopPartOffersCommand(
                userId,
                requestId,
                request.Offers.Select(offer => new CreateShopPartOfferInput(
                    offer.Quality!.Value, offer.Price, offer.Brand)).ToArray()),
            cancellationToken);
        return created ? NoContent() : NotFound();
    }

    [HttpGet("me/offers")]
    [ProducesResponseType(typeof(IReadOnlyList<ShopPartOfferResponse>), (int)HttpStatusCode.OK)]
    public async Task<IActionResult> GetMyOffers(CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        IReadOnlyList<ShopPartOfferResponse> offers = await _mediator.Send(
            new ListShopPartOffersQuery(userId), cancellationToken);
        return Ok(offers);
    }

    [HttpPut("me/offers/{offerId:guid}")]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    public async Task<IActionResult> UpdateMyOffer(
        [FromRoute] Guid offerId,
        [FromBody] UpdatePartsShopOfferRequest request,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        bool updated = await _mediator.Send(
            new UpdateShopPartOfferCommand(userId, offerId, request.Price!.Value, request.Brand),
            cancellationToken);
        return updated ? NoContent() : NotFound();
    }

    [HttpDelete("me/offers/{offerId:guid}")]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    public async Task<IActionResult> DeleteMyOffer(
        [FromRoute] Guid offerId,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        bool deleted = await _mediator.Send(
            new DeleteShopPartOfferCommand(userId, offerId), cancellationToken);
        return deleted ? NoContent() : NotFound();
    }
}

public class SavePartsShopProfileRequest
{
    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(500)]
    public string Address { get; set; } = string.Empty;

    [Required]
    [StringLength(50)]
    public string PhoneNumber { get; set; } = string.Empty;

    [Required]
    public IReadOnlyList<string> SupportedBrands { get; set; } = [];

    [Required]
    public IReadOnlyList<PartRequestCategory> SupportedCategories { get; set; } = [];
}

public class CreatePartsShopOffersRequest
{
    [Required]
    public IReadOnlyList<CreatePartsShopOfferRequest> Offers { get; set; } = [];
}

public class CreatePartsShopOfferRequest
{
    [Required]
    [EnumDataType(typeof(PartQuality))]
    public PartQuality? Quality { get; set; }

    [Range(typeof(decimal), "0.01", "999999999")]
    public decimal Price { get; set; }

    [StringLength(100)]
    public string? Brand { get; set; }
}

public class UpdatePartsShopOfferRequest
{
    [Required]
    [Range(typeof(decimal), "0.01", "999999999")]
    public decimal? Price { get; set; }

    [StringLength(100)]
    public string? Brand { get; set; }
}
