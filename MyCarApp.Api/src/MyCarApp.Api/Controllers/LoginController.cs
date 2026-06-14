using MediatR;
using Microsoft.AspNetCore.Mvc;
using MyCarApp.Commands.Tokens;
using MyCarApp.Commands.Tokens.ForgotPassword;
using MyCarApp.Commands.Tokens.Models;
using MyCarApp.Commands.Tokens.RefreshToken;
using MyCarApp.Commands.Tokens.RefreshToken.Models;
using MyCarApp.Commands.Tokens.ResetPassword;
using MyCarApp.Commands.Tokens.RevokeToken;
using System.Net;

namespace MyCarApp.Api.Controllers;

[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
public class LoginController : Controller
{
    private readonly IMediator _mediator;

    public LoginController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<LoginCommandResponse>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [Produces("application/json")]
    public async Task<IActionResult> GetToken([FromBody] LoginCommand request, CancellationToken cancellationToken)
    {
        LoginCommandResponse response = await _mediator.Send(request, cancellationToken);
        return Ok(ApiResponse<LoginCommandResponse>.Ok(response));
    }

    [HttpPost("refresh")]
    [ProducesResponseType(typeof(ApiResponse<RefreshTokenCommandResponse>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.Unauthorized)]
    [Produces("application/json")]
    public async Task<IActionResult> Refresh([FromBody] RefreshTokenCommand request, CancellationToken cancellationToken)
    {
        RefreshTokenCommandResponse response = await _mediator.Send(request, cancellationToken);
        return Ok(ApiResponse<RefreshTokenCommandResponse>.Ok(response));
    }

    [HttpPost("revoke")]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    [ProducesResponseType((int)HttpStatusCode.Unauthorized)]
    [Produces("application/json")]
    public async Task<IActionResult> Revoke([FromBody] RevokeTokenCommand request, CancellationToken cancellationToken)
    {
        await _mediator.Send(request, cancellationToken);
        return NoContent();
    }

    [HttpPost("forgot-password")]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    [Produces("application/json")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordCommand request, CancellationToken cancellationToken)
    {
        await _mediator.Send(request, cancellationToken);
        return NoContent();
    }

    [HttpPost("reset-password")]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [Produces("application/json")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordCommand request, CancellationToken cancellationToken)
    {
        await _mediator.Send(request, cancellationToken);
        return NoContent();
    }
}
