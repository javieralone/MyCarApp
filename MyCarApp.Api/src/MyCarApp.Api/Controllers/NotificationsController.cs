using MyCarApp.Infrastructure.CrossCutting.Authentications;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using MyCarApp.Commands.Notifications.MarkAllRead;
using MyCarApp.Commands.Notifications.MarkRead;
using MyCarApp.Queries.Notifications.List;
using MyCarApp.Queries.Notifications.UnreadCount;
using System.Net;

namespace MyCarApp.Api.Controllers;

[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
public class NotificationsController : CommonControllerBase
{
    private readonly IMediator _mediator;

    public NotificationsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<IEnumerable<NotificationResponse>>), (int)HttpStatusCode.OK)]
    [Produces("application/json")]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        IEnumerable<NotificationResponse> result = await _mediator.Send(
            new GetNotificationsQuery(userId), cancellationToken);
        return Ok(ApiResponse<IEnumerable<NotificationResponse>>.Ok(result));
    }

    [HttpGet("unread-count")]
    [ProducesResponseType(typeof(ApiResponse<int>), (int)HttpStatusCode.OK)]
    [Produces("application/json")]
    public async Task<IActionResult> GetUnreadCount(CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        int count = await _mediator.Send(new GetUnreadCountQuery(userId), cancellationToken);
        return Ok(ApiResponse<int>.Ok(count));
    }

    [HttpPatch("{id:guid}/read")]
    [ProducesResponseType(typeof(ApiResponse<bool>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> MarkAsRead([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        bool result = await _mediator.Send(new MarkNotificationReadCommand(id, userId), cancellationToken);
        return Ok(ApiResponse<bool>.Ok(result));
    }

    [HttpPatch("read-all")]
    [ProducesResponseType(typeof(ApiResponse<bool>), (int)HttpStatusCode.OK)]
    [Produces("application/json")]
    public async Task<IActionResult> MarkAllAsRead(CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        bool result = await _mediator.Send(new MarkAllNotificationsReadCommand(userId), cancellationToken);
        return Ok(ApiResponse<bool>.Ok(result));
    }
}
