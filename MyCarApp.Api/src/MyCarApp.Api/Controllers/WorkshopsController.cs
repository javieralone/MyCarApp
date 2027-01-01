using MyCarApp.Infrastructure.CrossCutting.Authentications;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyCarApp.Commands.Appointments.Create;
using MyCarApp.Commands.Workshops.Appointments.Cancel;
using MyCarApp.Commands.Workshops.Appointments.CheckIn;
using MyCarApp.Commands.Workshops.PartRequests.Create;
using MyCarApp.Commands.Workshops.PartRequests.Delete;
using MyCarApp.Commands.Workshops.Profile;
using MyCarApp.Commands.Workshops.Schedule;
using MyCarApp.Commands.Workshops.Services;
using MyCarApp.Commands.Workshops.Vehicles;
using MyCarApp.Commands.Workshops.Vehicles.CloseWithoutService;
using MyCarApp.Commands.Workshops.Vehicles.UpdateStatus;
using MyCarApp.Commands.Workshops.Vehicles.UpdateRepair;
using MyCarApp.Commands.Workshops.Vehicles.UpdateDetails;
using MyCarApp.Commands.Workshops.Vehicles.DeleteRepair;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Queries.Workshops.Availability;
using MyCarApp.Queries.Workshops.Appointments;
using MyCarApp.Queries.Workshops.Get;
using MyCarApp.Queries.Workshops.Profile;
using MyCarApp.Queries.Workshops.Search;
using MyCarApp.Queries.Workshops.Schedule;
using MyCarApp.Queries.Workshops.Services;
using MyCarApp.Queries.Workshops.ServiceTypes;
using MyCarApp.Queries.Workshops.Vehicles;
using MyCarApp.Queries.Workshops.PartRequests.Get;
using MyCarApp.Queries.Workshops.PartRequests.List;
using MyCarApp.Queries.Workshops.PartRequests.Shop;
using System.Net;
using System.ComponentModel.DataAnnotations;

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
            request.Features,
            request.VehicleType,
            request.SupportedBrands), cancellationToken);
        return Ok(result);
    }

    [HttpGet("me/schedule")]
    [Authorize]
    [ProducesResponseType(typeof(WorkshopScheduleResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    public async Task<IActionResult> GetMySchedule(CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        WorkshopScheduleResponse? result = await _mediator.Send(
            new GetMyWorkshopScheduleQuery(userId), cancellationToken);
        return result is null ? NoContent() : Ok(result);
    }

    [HttpPut("me/schedule")]
    [Authorize]
    [ProducesResponseType(typeof(SaveWorkshopScheduleResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    public async Task<IActionResult> SaveMySchedule(
        [FromBody] SaveMyWorkshopScheduleRequest request,
        CancellationToken cancellationToken)
    {
        if (request.Days is null || request.Days.Any(day => day is null))
            return BadRequest("The schedule must include each day of the week.");

        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        SaveWorkshopScheduleResponse result = await _mediator.Send(new SaveWorkshopScheduleCommand(
            userId,
            request.Days.Select(day => new SaveWorkshopScheduleDay(
                day.DayOfWeek,
                day.IsOpen,
                day.OpeningTime,
                day.ClosingTime,
                day.AppointmentSlots)).ToArray(),
            request.TimeZoneId), cancellationToken);
        return Ok(result);
    }

    [HttpGet("me/appointments")]
    [Authorize]
    [ProducesResponseType(typeof(IEnumerable<MyWorkshopAppointmentResponse>), (int)HttpStatusCode.OK)]
    public async Task<IActionResult> GetMyAppointments(CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        IEnumerable<MyWorkshopAppointmentResponse> result = await _mediator.Send(
            new GetMyWorkshopAppointmentsQuery(userId), cancellationToken);
        return Ok(result);
    }

    [HttpDelete("me/appointments/{appointmentId:guid}")]
    [Authorize]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [ProducesResponseType((int)HttpStatusCode.Conflict)]
    public async Task<IActionResult> CancelMyAppointment(
        [FromRoute] Guid appointmentId,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        WorkshopAppointmentActionResult result = await _mediator.Send(
            new CancelWorkshopAppointmentCommand(userId, appointmentId), cancellationToken);
        return result switch
        {
            WorkshopAppointmentActionResult.Updated => NoContent(),
            WorkshopAppointmentActionResult.NotFound => NotFound(),
            _ => Conflict("Only scheduled appointments can be cancelled.")
        };
    }

    [HttpPost("me/appointments/{appointmentId:guid}/check-in")]
    [Authorize]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [ProducesResponseType((int)HttpStatusCode.Conflict)]
    public async Task<IActionResult> CheckInMyAppointment(
        [FromRoute] Guid appointmentId,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        WorkshopAppointmentActionResult result = await _mediator.Send(
            new CheckInWorkshopAppointmentCommand(userId, appointmentId), cancellationToken);
        return result switch
        {
            WorkshopAppointmentActionResult.Updated => NoContent(),
            WorkshopAppointmentActionResult.NotFound => NotFound(),
            _ => Conflict("Only scheduled appointments can be checked in.")
        };
    }

    [HttpGet("me/services")]
    [Authorize]
    [ProducesResponseType(typeof(IReadOnlyList<ServiceType>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    public async Task<IActionResult> GetMyServices(CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        IReadOnlyList<ServiceType>? result = await _mediator.Send(
            new GetMyWorkshopServicesQuery(userId), cancellationToken);
        return result is null ? NoContent() : Ok(result);
    }

    [HttpPut("me/services")]
    [Authorize]
    [ProducesResponseType(typeof(IReadOnlyList<ServiceType>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    public async Task<IActionResult> SaveMyServices(
        [FromBody] SaveMyWorkshopServicesRequest request,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        IReadOnlyList<ServiceType> result = await _mediator.Send(
            new SaveMyWorkshopServicesCommand(userId, request.Services), cancellationToken);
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

    [HttpGet("me/vehicles/{vehicleId:guid}")]
    [Authorize]
    [ProducesResponseType(typeof(WorkshopVehicleDetailsResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    public async Task<IActionResult> GetMyVehicleDetails(
        [FromRoute] Guid vehicleId,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        WorkshopVehicleDetailsResponse? result = await _mediator.Send(
            new GetWorkshopVehicleDetailsQuery(userId, vehicleId), cancellationToken);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPut("me/vehicles/{vehicleId:guid}/details")]
    [Authorize]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    public async Task<IActionResult> UpdateMyVehicleDetails(
        [FromRoute] Guid vehicleId,
        [FromBody] UpdateWorkshopVehicleDetailsRequest request,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        bool updated = await _mediator.Send(
            new UpdateWorkshopVehicleDetailsCommand(
                userId,
                vehicleId,
                request.Year,
                request.Mileage,
                request.ChasisNumber,
                request.EngineNumber,
                request.OilType,
                request.OilSAE,
                request.AirPressure,
                request.FuelType,
                request.TransmissionType,
                request.AcRefrigerantCode),
            cancellationToken);
        return updated ? NoContent() : NotFound();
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

    [HttpPut("me/vehicles/{vehicleId:guid}/status")]
    [Authorize]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    public async Task<IActionResult> UpdateMyVehicleStatus(
        [FromRoute] Guid vehicleId,
        [FromBody] UpdateWorkshopVehicleStatusRequest request,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        WorkshopVehicleEntryUpdateResult result = await _mediator.Send(
            new UpdateWorkshopVehicleStatusCommand(userId, vehicleId, request.Status),
            cancellationToken);
        return result switch
        {
            WorkshopVehicleEntryUpdateResult.Updated => NoContent(),
            WorkshopVehicleEntryUpdateResult.NotFound => NotFound(),
            _ => BadRequest("The vehicle status cannot move to that state yet.")
        };
    }

    [HttpDelete("me/vehicles/{vehicleId:guid}")]
    [Authorize]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    public async Task<IActionResult> CloseVehicleWithoutService(
        [FromRoute] Guid vehicleId,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        WorkshopVehicleEntryUpdateResult result = await _mediator.Send(
            new CloseWorkshopVehicleWithoutServiceCommand(userId, vehicleId),
            cancellationToken);
        return result switch
        {
            WorkshopVehicleEntryUpdateResult.Updated => NoContent(),
            WorkshopVehicleEntryUpdateResult.NotFound => NotFound(),
            _ => BadRequest("Only a checked-in vehicle can be returned without service.")
        };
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

    [HttpGet("me/vehicles/{vehicleId:guid}/history")]
    [Authorize]
    [ProducesResponseType(typeof(IEnumerable<WorkshopVehicleHistoryResponse>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    public async Task<IActionResult> GetVehicleRepairHistory(
        [FromRoute] Guid vehicleId,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        IEnumerable<WorkshopVehicleHistoryResponse>? result = await _mediator.Send(
            new ListWorkshopVehicleHistoryQuery(userId, vehicleId), cancellationToken);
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
            request.Mileage!.Value,
            request.Cost,
            request.Notes,
            imageStream,
            request.InvoiceImage?.ContentType), cancellationToken);
        return result is null ? NotFound() : Created(string.Empty, result);
    }

    [HttpPut("me/vehicles/{vehicleId:guid}/repairs/{repairId:guid}")]
    [Authorize]
    [ProducesResponseType(typeof(WorkshopRepairCommandResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> UpdateVehicleRepair(
        [FromRoute] Guid vehicleId,
        [FromRoute] Guid repairId,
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
        var result = await _mediator.Send(new UpdateWorkshopRepairCommand(
            userId,
            vehicleId,
            repairId,
            request.Title,
            request.RepairDate,
            request.Description,
            request.Mileage!.Value,
            request.Cost,
            request.Notes,
            imageStream,
            request.InvoiceImage?.ContentType), cancellationToken);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpDelete("me/vehicles/{vehicleId:guid}/repairs/{repairId:guid}")]
    [Authorize]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    public async Task<IActionResult> DeleteVehicleRepair(
        [FromRoute] Guid vehicleId,
        [FromRoute] Guid repairId,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        bool deleted = await _mediator.Send(
            new DeleteWorkshopRepairCommand(userId, vehicleId, repairId),
            cancellationToken);
        return deleted ? NoContent() : NotFound();
    }

    [HttpGet("me/vehicles/{vehicleId:guid}/part-requests")]
    [Authorize]
    [ProducesResponseType(typeof(IReadOnlyList<WorkshopPartRequestSummaryResponse>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    public async Task<IActionResult> GetMyVehiclePartRequests(
        [FromRoute] Guid vehicleId,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        IReadOnlyList<WorkshopPartRequestSummaryResponse>? result = await _mediator.Send(
            new ListWorkshopPartRequestsQuery(userId, vehicleId), cancellationToken);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpPost("me/vehicles/{vehicleId:guid}/part-requests")]
    [Authorize]
    [Consumes("multipart/form-data")]
    [ProducesResponseType(typeof(WorkshopPartRequestResponse), (int)HttpStatusCode.Created)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    public async Task<IActionResult> CreateMyVehiclePartRequest(
        [FromRoute] Guid vehicleId,
        [FromForm] CreateWorkshopPartRequestRequest request,
        CancellationToken cancellationToken)
    {
        if (request.Photo is { Length: > 5 * 1024 * 1024 })
            return BadRequest("Part photo exceeds 5 MB limit.");
        if (request.Photo is not null
            && request.Photo.ContentType is not ("image/jpeg" or "image/png" or "image/webp"))
            return BadRequest("Part photo must be a JPEG, PNG, or WebP image.");

        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        if (request.Category is null)
            return BadRequest("Part request category is required.");

        using Stream? photoStream = request.Photo?.OpenReadStream();
        WorkshopPartRequestResponse? result = await _mediator.Send(
            new CreateWorkshopPartRequestCommand(
                userId,
                vehicleId,
                request.Category.Value,
                request.Title,
                request.Description,
                photoStream,
                request.Photo?.ContentType),
            cancellationToken);
        return result is null ? NotFound() : Created(string.Empty, result);
    }

    [HttpGet("me/vehicles/{vehicleId:guid}/part-requests/{requestId:guid}")]
    [Authorize]
    [ProducesResponseType(typeof(WorkshopPartRequestDetailsResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    public async Task<IActionResult> GetMyVehiclePartRequest(
        [FromRoute] Guid vehicleId,
        [FromRoute] Guid requestId,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        WorkshopPartRequestDetailsResponse? result = await _mediator.Send(
            new GetWorkshopPartRequestQuery(userId, vehicleId, requestId), cancellationToken);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpGet("me/vehicles/{vehicleId:guid}/part-requests/{requestId:guid}/shops/{partsShopId:guid}")]
    [Authorize]
    [ProducesResponseType(typeof(WorkshopPartShopOffersResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    public async Task<IActionResult> GetMyPartShopOffers(
        [FromRoute] Guid vehicleId,
        [FromRoute] Guid requestId,
        [FromRoute] Guid partsShopId,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        WorkshopPartShopOffersResponse? result = await _mediator.Send(
            new GetWorkshopPartShopOffersQuery(userId, vehicleId, requestId, partsShopId),
            cancellationToken);
        return result is null ? NotFound() : Ok(result);
    }

    [HttpDelete("me/vehicles/{vehicleId:guid}/part-requests/{requestId:guid}")]
    [Authorize]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    public async Task<IActionResult> DeleteMyVehiclePartRequest(
        [FromRoute] Guid vehicleId,
        [FromRoute] Guid requestId,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        bool deleted = await _mediator.Send(
            new DeleteWorkshopPartRequestCommand(userId, vehicleId, requestId),
            cancellationToken);
        return deleted ? NoContent() : NotFound();
    }
}

public record SaveMyWorkshopProfileRequest(
    string Name,
    string Address,
    string PhoneNumber,
    double Latitude,
    double Longitude,
    IReadOnlyList<WorkshopServices>? Features = null,
    VehicleType? VehicleType = null,
    IReadOnlyList<string>? SupportedBrands = null);

public record IntakeWorkshopVehicleRequest(string LicensePlate);
public record UpdateWorkshopVehicleStatusRequest(VehicleStatus Status);
public record UpdateWorkshopVehicleDetailsRequest(
    int Year,
    int Mileage,
    string? ChasisNumber,
    string? EngineNumber,
    OilType? OilType,
    string? OilSAE,
    string? AirPressure,
    string? FuelType,
    string? TransmissionType,
    string? AcRefrigerantCode);

public record SaveMyWorkshopScheduleRequest(
    IReadOnlyList<SaveMyWorkshopScheduleDayRequest> Days,
    string TimeZoneId);

public record SaveMyWorkshopScheduleDayRequest(
    DayOfWeek DayOfWeek,
    bool IsOpen,
    string? OpeningTime,
    string? ClosingTime,
    IReadOnlyList<string> AppointmentSlots);

public record SaveMyWorkshopServicesRequest(IReadOnlyList<ServiceType> Services);

public class CreateWorkshopRepairRequest
{
    public string Title { get; set; } = string.Empty;
    public DateTime RepairDate { get; set; }
    public string Description { get; set; } = string.Empty;
    [Required]
    public int? Mileage { get; set; }
    public double Cost { get; set; }
    public string? Notes { get; set; }
    public IFormFile? InvoiceImage { get; set; }
}

public class CreateWorkshopPartRequestRequest
{
    [Required]
    [EnumDataType(typeof(PartRequestCategory))]
    public PartRequestCategory? Category { get; set; }
    [Required]
    [StringLength(200)]
    public string Title { get; set; } = string.Empty;
    [StringLength(1000)]
    public string? Description { get; set; }
    public IFormFile? Photo { get; set; }
}
