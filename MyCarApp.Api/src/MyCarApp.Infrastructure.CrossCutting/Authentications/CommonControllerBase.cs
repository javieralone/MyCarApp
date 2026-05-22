using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MyCarApp.Infrastructure.CrossCutting.Authentications;

[Authorize]
[ApiController]
public class CommonControllerBase : ControllerBase { }
