using MyCarApp.Infrastructure.CrossCutting.Authentications;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using MyCarApp.Commands.Appointments.Create;
using MyCarApp.Queries.Workshops.Availability;
using MyCarApp.Queries.Workshops.Get;
using MyCarApp.Queries.Workshops.Search;
using MyCarApp.Queries.Workshops.ServiceTypes;
using System.Net;

namespace MyCarApp.Api.Controllers;

[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
public class WorkshopsController : CommonControllerBase
{
    private readonly IMediator _mediator;

    public WorkshopsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("service-types")]
    [ProducesResponseType(typeof(IEnumerable<ServiceTypeResponse>), (int)HttpStatusCode.OK)]
    [Produces("application/json")]
    public async Task<IActionResult> GetServiceTypes(CancellationToken cancellationToken)
    {
        IEnumerable<ServiceTypeResponse> result = await _mediator.Send(new GetServiceTypesQuery(), cancellationToken);
        return Ok(result);
    }

    [HttpPost("search")]
    [ProducesResponseType(typeof(IEnumerable<WorkshopResponse>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [Produces("application/json")]
    public async Task<IActionResult> Search([FromBody] SearchWorkshopsRequest request, CancellationToken cancellationToken)
    {
        IEnumerable<WorkshopResponse> result = await _mediator.Send(new SearchWorkshopsQuery(request), cancellationToken);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(WorkshopDetailResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> GetById([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        WorkshopDetailResponse result = await _mediator.Send(new GetWorkshopQuery(id), cancellationToken);
        return Ok(result);
    }

    [HttpGet("{id:guid}/availability")]
    [ProducesResponseType(typeof(IEnumerable<WorkshopDayAvailability>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> GetAvailability([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        IEnumerable<WorkshopDayAvailability> result = await _mediator.Send(
            new GetWorkshopAvailabilityQuery(id), cancellationToken);
        return Ok(result);
    }

    [HttpPost("{id:guid}/appointments")]
    [ProducesResponseType(typeof(CreateAppointmentCommandResponse), (int)HttpStatusCode.Created)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [Produces("application/json")]
    public async Task<IActionResult> CreateAppointment(
        [FromRoute] Guid id,
        [FromBody] CreateAppointmentCommandRequest request,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        CreateAppointmentCommandResponse result = await _mediator.Send(
            new CreateAppointmentCommand(id, userId, request), cancellationToken);
        return Created(string.Empty, result);
    }
}
