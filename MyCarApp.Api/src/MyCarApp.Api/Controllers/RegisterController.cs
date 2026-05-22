using MediatR;
using Microsoft.AspNetCore.Mvc;
using MyCarApp.Commands.Users.Register;
using System.Net;

namespace MyCarApp.Api.Controllers;

[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
public class RegisterController : Controller
{
    private readonly IMediator _mediator;

    public RegisterController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpPost]
    [ProducesResponseType(typeof(RegisterCommandResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType((int)HttpStatusCode.Conflict)]
    [Produces("application/json")]
    public async Task<IActionResult> Register([FromBody] RegisterCommand request)
    {
        RegisterCommandResponse response = await _mediator.Send(request);
        return Ok(ApiResponse<RegisterCommandResponse>.Ok(response, "User registered successfully."));
    }
}
