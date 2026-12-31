using MyCarApp.Infrastructure.CrossCutting.Authentications;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyCarApp.Commands.Users.Profile;
using MyCarApp.Queries.Users.GetProfile;
using System.Net;

namespace MyCarApp.Api.Controllers;

[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
[Authorize]
public class UsersController : CommonControllerBase
{
    private readonly IMediator _mediator;

    public UsersController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("me")]
    [ProducesResponseType(typeof(UserProfileResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> GetProfile(CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        UserProfileResponse result = await _mediator.Send(new GetUserProfileQuery(userId), cancellationToken);
        return Ok(result);
    }

    [HttpPut("me")]
    [ProducesResponseType(typeof(UpdateMyProfileCommandResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    public async Task<IActionResult> UpdateProfile(
        [FromBody] UpdateMyProfileRequest request,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        UpdateMyProfileCommandResponse result = await _mediator.Send(
            new UpdateMyProfileCommand(
                userId,
                request.Name,
                request.PhoneNumber,
                request.PreferredLanguage,
                request.DarkMode),
            cancellationToken);
        return Ok(result);
    }
}

public record UpdateMyProfileRequest(
    string Name,
    string? PhoneNumber,
    string? PreferredLanguage = null,
    bool? DarkMode = null);
