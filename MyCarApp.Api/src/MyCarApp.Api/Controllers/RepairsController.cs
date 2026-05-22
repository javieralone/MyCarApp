using MediatR;
using Microsoft.AspNetCore.Mvc;
using MyCarApp.Queries.Repairs.Get;
using MyCarApp.Queries.Repairs.List;
using System.Net;

namespace MyCarApp.Api.Controllers;

[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
public class RepairsController : CommonControllerBase
{
    private readonly IMediator _mediator;

    public RepairsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<RepairResponse>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> GetById([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        RepairResponse result = await _mediator.Send(new GetRepairQuery(id), cancellationToken);
        return Ok(ApiResponse<RepairResponse>.Ok(result));
    }
}
