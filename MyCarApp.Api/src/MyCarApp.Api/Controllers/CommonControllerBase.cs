using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MyCarApp.Api.Controllers;

//[Authorize]
[ApiController]
public class CommonControllerBase : ControllerBase { }
