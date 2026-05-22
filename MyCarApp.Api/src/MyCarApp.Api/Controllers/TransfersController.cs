using MyCarApp.Infrastructure.CrossCutting.Authentications;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using MyCarApp.Commands.Transfers.Accept;
using MyCarApp.Commands.Transfers.Cancel;
using MyCarApp.Commands.Transfers.Reject;
using MyCarApp.Queries.Vehicles;
using System.Net;

namespace MyCarApp.Api.Controllers;

[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
public class TransfersController : CommonControllerBase
{
    private readonly IMediator _mediator;

    public TransfersController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost("{id:guid}/accept")]
    [ProducesResponseType(typeof(ApiResponse<bool>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType((int)HttpStatusCode.Unauthorized)]
    [Produces("application/json")]
    public async Task<IActionResult> Accept(
        [FromRoute] Guid id,
        [FromBody] AcceptTransferCommandRequest request,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        bool result = await _mediator.Send(new AcceptTransferCommand(id, userId, request), cancellationToken);
        return Ok(ApiResponse<bool>.Ok(result));
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<bool>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType((int)HttpStatusCode.Unauthorized)]
    [Produces("application/json")]
    public async Task<IActionResult> Cancel(
        [FromRoute] Guid id,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        bool result = await _mediator.Send(new CancelTransferCommand(id, userId), cancellationToken);
        return Ok(ApiResponse<bool>.Ok(result));
    }

    [HttpPost("{id:guid}/reject")]
    [ProducesResponseType(typeof(ApiResponse<bool>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType((int)HttpStatusCode.Unauthorized)]
    [Produces("application/json")]
    public async Task<IActionResult> Reject(
        [FromRoute] Guid id,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        bool result = await _mediator.Send(new RejectTransferCommand(id, userId), cancellationToken);
        return Ok(ApiResponse<bool>.Ok(result));
    }
}
