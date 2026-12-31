using MyCarApp.Infrastructure.CrossCutting.Authentications;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyCarApp.Commands.Appointments.Create;
using MyCarApp.Commands.Workshops.Profile;
using MyCarApp.Commands.Workshops.Vehicles;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Queries.Workshops.Availability;
using MyCarApp.Queries.Workshops.Get;
using MyCarApp.Queries.Workshops.Profile;
using MyCarApp.Queries.Workshops.Search;
using MyCarApp.Queries.Workshops.ServiceTypes;
using MyCarApp.Queries.Workshops.Vehicles;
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
    [Authorize]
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

    [HttpGet("me")]
    [Authorize]
    [ProducesResponseType(typeof(WorkshopProfileResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    public async Task<IActionResult> GetMyProfile(CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        var result = await _mediator.Send(new GetMyWorkshopProfileQuery(userId), cancellationToken);
        return result is null ? NoContent() : Ok(result);
    }

    [HttpPut("me")]
    [Authorize]
    [ProducesResponseType(typeof(WorkshopProfileResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    public async Task<IActionResult> SaveMyProfile(
        [FromBody] SaveMyWorkshopProfileRequest request,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        var result = await _mediator.Send(new SaveMyWorkshopProfileCommand(
            userId,
            request.Name,
            request.Address,
            request.PhoneNumber,
            request.Latitude,
            request.Longitude,
            request.Features), cancellationToken);
        return Ok(result);
    }

    [HttpGet("me/vehicles")]
    [Authorize]
    [ProducesResponseType(typeof(IEnumerable<WorkshopVehicleResponse>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    public async Task<IActionResult> GetMyVehicles(CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        var result = await _mediator.Send(new ListMyWorkshopVehiclesQuery(userId), cancellationToken);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost("me/vehicles/intake")]
    [Authorize]
    [ProducesResponseType(typeof(WorkshopVehicleIntakeResponse), (int)HttpStatusCode.Created)]
    [ProducesResponseType(typeof(WorkshopVehicleIntakeResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    public async Task<IActionResult> IntakeVehicle(
        [FromBody] IntakeWorkshopVehicleRequest request,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        var result = await _mediator.Send(
            new IntakeWorkshopVehicleCommand(userId, request.LicensePlate), cancellationToken);
        if (result is null)
            return NotFound("Vehicle or workshop profile was not found.");

        return result.Created ? Created(string.Empty, result.Vehicle) : Ok(result.Vehicle);
    }

    [HttpGet("me/vehicles/{vehicleId:guid}/repairs")]
    [Authorize]
    [ProducesResponseType(typeof(IEnumerable<WorkshopRepairResponse>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    public async Task<IActionResult> GetVehicleRepairs(
        [FromRoute] Guid vehicleId,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        var result = await _mediator.Send(
            new ListWorkshopVehicleRepairsQuery(userId, vehicleId), cancellationToken);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost("me/vehicles/{vehicleId:guid}/repairs")]
    [Authorize]
    [ProducesResponseType(typeof(WorkshopRepairCommandResponse), (int)HttpStatusCode.Created)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> CreateVehicleRepair(
        [FromRoute] Guid vehicleId,
        [FromForm] CreateWorkshopRepairRequest request,
        CancellationToken cancellationToken)
    {
        if (request.InvoiceImage is { Length: > 5 * 1024 * 1024 })
            return BadRequest("Invoice image exceeds 5 MB limit.");

        if (request.InvoiceImage is not null
            && request.InvoiceImage.ContentType is not ("image/jpeg" or "image/png" or "image/webp"))
            return BadRequest("Invoice must be a JPEG, PNG, or WebP image.");

        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        using Stream? imageStream = request.InvoiceImage?.OpenReadStream();
        var result = await _mediator.Send(new CreateWorkshopRepairCommand(
            userId,
            vehicleId,
            request.Title,
            request.RepairDate,
            request.Description,
            request.Cost,
            request.Notes,
            imageStream,
            request.InvoiceImage?.ContentType), cancellationToken);
        return result is null ? NotFound() : Created(string.Empty, result);
    }
}

public record SaveMyWorkshopProfileRequest(
    string Name,
    string Address,
    string PhoneNumber,
    double Latitude,
    double Longitude,
    IReadOnlyList<WorkshopServices>? Features = null);

public record IntakeWorkshopVehicleRequest(string LicensePlate);

public class CreateWorkshopRepairRequest
{
    public string Title { get; set; } = string.Empty;
    public DateTime RepairDate { get; set; }
    public string Description { get; set; } = string.Empty;
    public double Cost { get; set; }
    public string? Notes { get; set; }
    public IFormFile? InvoiceImage { get; set; }
}
