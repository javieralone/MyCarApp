using MyCarApp.Infrastructure.CrossCutting.Authentications;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyCarApp.Commands.VehicleDetails.Save;
using MyCarApp.Commands.VehicleReminders.Save;
using MyCarApp.Commands.Appointments.Cancel;
using MyCarApp.Commands.Vehicles.Create;
using MyCarApp.Commands.Vehicles.Delete;
using MyCarApp.Commands.Vehicles.Transfer;
using MyCarApp.Commands.Vehicles.Update;
using MyCarApp.Commands.Vehicles.Photos.Delete;
using MyCarApp.Commands.Vehicles.Photos.SetDefault;
using MyCarApp.Commands.Vehicles.Photos.Upload;
using MyCarApp.Queries.Repairs.Get;
using MyCarApp.Queries.Repairs.List;
using MyCarApp.Queries.Appointments.List;
using MyCarApp.Queries.VehicleDetails.Get;
using MyCarApp.Queries.VehicleReminders.Get;
using MyCarApp.Queries.Vehicles;
using MyCarApp.Queries.Vehicles.Get;
using MyCarApp.Queries.Vehicles.List;
using MyCarApp.Queries.Vehicles.Photos;
using MyCarApp.Queries.Vehicles.Photos.List;
using System.Net;

namespace MyCarApp.Api.Controllers;

[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/[controller]")]
[Authorize]
public class VehiclesController : CommonControllerBase
{
    private readonly IMediator _mediator;

    public VehiclesController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<VehicleResponse>), (int)HttpStatusCode.OK)]
    [Produces("application/json")]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        IEnumerable<VehicleResponse> result = await _mediator.Send(new ListVehiclesQuery(userId), cancellationToken);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(VehicleResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> GetById([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        VehicleResponse result = await _mediator.Send(new GetVehicleQuery(id, userId), cancellationToken);
        return Ok(result);
    }

    [HttpPost]
    [ProducesResponseType(typeof(CreateVehicleCommandResponse), (int)HttpStatusCode.Created)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType((int)HttpStatusCode.Conflict)]
    [Produces("application/json")]
    public async Task<IActionResult> Create([FromBody] CreateVehicleCommandRequest request, CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        CreateVehicleCommandResponse result = await _mediator.Send(new CreateVehicleCommand(request, userId), cancellationToken);
        return Created(string.Empty, result);
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(UpdateVehicleCommandResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [Produces("application/json")]
    public async Task<IActionResult> Update(
        [FromRoute] Guid id,
        [FromBody] UpdateVehicleCommandRequest request,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        UpdateVehicleCommandResponse result = await _mediator.Send(new UpdateVehicleCommand(id, request, userId), cancellationToken);
        return Ok(result);
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> Delete([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        await _mediator.Send(new DeleteVehicleCommand(id, userId), cancellationToken);
        return NoContent();
    }

    [HttpGet("{id:guid}/details")]
    [ProducesResponseType(typeof(VehicleDetailsResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> GetDetails([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        VehicleDetailsResponse? result = await _mediator.Send(new GetVehicleDetailsQuery(id, userId), cancellationToken);
        return Ok(result);
    }

    [HttpPut("{id:guid}/details")]
    [ProducesResponseType(typeof(SaveVehicleDetailsCommandResponse), (int)HttpStatusCode.Created)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [Produces("application/json")]
    public async Task<IActionResult> SaveDetails(
        [FromRoute] Guid id,
        [FromBody] SaveVehicleDetailsCommandRequest request,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        SaveVehicleDetailsCommandResponse result = await _mediator.Send(
            new SaveVehicleDetailsCommand(id, userId, request), cancellationToken);
        return Created(string.Empty, result);
    }

    [HttpGet("{id:guid}/reminders")]
    [ProducesResponseType(typeof(VehicleRemindersResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> GetReminders([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        VehicleRemindersResponse? result = await _mediator.Send(new GetVehicleRemindersQuery(id, userId), cancellationToken);
        return Ok(result);
    }

    [HttpPut("{id:guid}/reminders")]
    [ProducesResponseType(typeof(SaveVehicleRemindersCommandResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [Produces("application/json")]
    public async Task<IActionResult> SaveReminders(
        [FromRoute] Guid id,
        [FromBody] SaveVehicleRemindersCommandRequest request,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        SaveVehicleRemindersCommandResponse result = await _mediator.Send(
            new SaveVehicleRemindersCommand(id, userId, request), cancellationToken);
        return Ok(result);
    }

    [HttpPost("{id:guid}/transfer")]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [Produces("application/json")]
    public async Task<IActionResult> Transfer(
        [FromRoute] Guid id,
        [FromBody] TransferVehicleCommandRequest request,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        await _mediator.Send(new TransferVehicleCommand(id, userId, request), cancellationToken);
        return NoContent();
    }

    [HttpGet("{id:guid}/repairs")]
    [ProducesResponseType(typeof(IEnumerable<RepairSummaryResponse>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> GetRepairs([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        IEnumerable<RepairSummaryResponse> result = await _mediator.Send(new ListVehicleRepairsQuery(id, userId), cancellationToken);
        return Ok(result);
    }

    [HttpGet("{id:guid}/appointments")]
    [ProducesResponseType(typeof(IEnumerable<VehicleAppointmentResponse>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> GetAppointments([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        IEnumerable<VehicleAppointmentResponse> result = await _mediator.Send(
            new ListVehicleAppointmentsQuery(id, userId), cancellationToken);
        return Ok(result);
    }

    [HttpDelete("{id:guid}/appointments/{appointmentId:guid}")]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> CancelAppointment(
        [FromRoute] Guid id,
        [FromRoute] Guid appointmentId,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        await _mediator.Send(
            new CancelAppointmentCommand(appointmentId, id, userId), cancellationToken);
        return NoContent();
    }

    [HttpGet("{id:guid}/repairs/{repairId:guid}")]
    [ProducesResponseType(typeof(RepairResponse), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> GetRepair(
        [FromRoute] Guid id,
        [FromRoute] Guid repairId,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        RepairResponse result = await _mediator.Send(new GetRepairQuery(repairId, id, userId), cancellationToken);
        return Ok(result);
    }

    [HttpGet("{id:guid}/photos")]
    [ProducesResponseType(typeof(IEnumerable<VehiclePhotoResponse>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> GetPhotos([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        IEnumerable<VehiclePhotoResponse> result = await _mediator.Send(new ListVehiclePhotosQuery(id, userId), cancellationToken);
        return Ok(result);
    }

    [HttpPost("{id:guid}/photos")]
    [ProducesResponseType(typeof(UploadVehiclePhotoCommandResponse), (int)HttpStatusCode.Created)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> UploadPhoto(
        [FromRoute] Guid id,
        IFormFile file,
        CancellationToken cancellationToken)
    {
        if (file is null || file.Length == 0)
            return BadRequest("No file provided.");

        if (file.Length > 5 * 1024 * 1024)
            return BadRequest("File size exceeds 5 MB limit.");

        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;

        using Stream stream = file.OpenReadStream();
        UploadVehiclePhotoCommandResponse result = await _mediator.Send(
            new UploadVehiclePhotoCommand(id, userId, stream, file.FileName, file.ContentType),
            cancellationToken);

        return Created(string.Empty, result);
    }

    [HttpDelete("{id:guid}/photos/{photoId:guid}")]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [ProducesResponseType((int)HttpStatusCode.Unauthorized)]
    [Produces("application/json")]
    public async Task<IActionResult> DeletePhoto(
        [FromRoute] Guid id,
        [FromRoute] Guid photoId,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        await _mediator.Send(new DeleteVehiclePhotoCommand(photoId, id, userId), cancellationToken);
        return NoContent();
    }

    [HttpPut("{id:guid}/photos/{photoId:guid}/default")]
    [ProducesResponseType((int)HttpStatusCode.NoContent)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [ProducesResponseType((int)HttpStatusCode.Unauthorized)]
    [Produces("application/json")]
    public async Task<IActionResult> SetDefaultPhoto(
        [FromRoute] Guid id,
        [FromRoute] Guid photoId,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        await _mediator.Send(new SetDefaultVehiclePhotoCommand(photoId, id, userId), cancellationToken);
        return NoContent();
    }
}
