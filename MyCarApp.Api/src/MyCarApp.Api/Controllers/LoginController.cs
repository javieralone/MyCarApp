using MediatR;
using Microsoft.AspNetCore.Mvc;
using MyCarApp.Commands.Tokens;
using MyCarApp.Commands.Tokens.Models;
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
    [ProducesResponseType(typeof(LoginCommandResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [Produces("application/json")]
    public async Task<IActionResult> GetToken([FromBody] LoginCommand request)
    {
        LoginCommandResponse response = await _mediator.Send(request);
        return Ok(ApiResponse<LoginCommandResponse>.Ok(response));
    }
}