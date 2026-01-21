using MediatR;
using Microsoft.AspNetCore.Mvc;
using System.Net;

namespace MyCarApp.Api.Controllers;

[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
public class VehicleController : CommonControllerBase
{
    private readonly IMediator _mediator;

    public VehicleController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("{vehicleId}")]
    [ProducesResponseType(typeof(VehicleDtoResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [Produces("application/json")]
    public async Task<IActionResult> GetVehicle([FromRoute] Guid vehicleId, CancellationToken cancellationToken)
    {
        var response = await _mediator.Send(new GetVehicleQuery(vehicleId), cancellationToken);
        return Ok(response);
    }

    [HttpPut]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType((int)HttpStatusCode.OK)]
    [Produces("application/json")]
    public async Task<IActionResult> SyncVehicle([FromBody] SyncVehicleCommand request, CancellationToken cancellationToken)
    {
        var response = await _mediator.Send(request, cancellationToken);

        return Ok(response);
    }
}
