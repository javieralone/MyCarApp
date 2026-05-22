using MyCarApp.Infrastructure.CrossCutting.Authentications;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using MyCarApp.Commands.VehicleDetails.Save;
using MyCarApp.Commands.VehicleReminders.Save;
using MyCarApp.Commands.Vehicles.Create;
using MyCarApp.Commands.Vehicles.Delete;
using MyCarApp.Commands.Vehicles.Transfer;
using MyCarApp.Commands.Vehicles.Update;
using MyCarApp.Commands.Vehicles.Photos.Delete;
using MyCarApp.Commands.Vehicles.Photos.SetDefault;
using MyCarApp.Commands.Vehicles.Photos.Upload;
using MyCarApp.Queries.Repairs.List;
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
public class VehiclesController : CommonControllerBase
{
    private readonly IMediator _mediator;

    public VehiclesController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<IEnumerable<VehicleResponse>>), (int)HttpStatusCode.OK)]
    [Produces("application/json")]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        IEnumerable<VehicleResponse> result = await _mediator.Send(new ListVehiclesQuery(userId), cancellationToken);
        return Ok(ApiResponse<IEnumerable<VehicleResponse>>.Ok(result));
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<VehicleResponse>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> GetById([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        VehicleResponse result = await _mediator.Send(new GetVehicleQuery(id, userId), cancellationToken);
        return Ok(ApiResponse<VehicleResponse>.Ok(result));
    }

    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<CreateVehicleCommandResponse>), (int)HttpStatusCode.Created)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [Produces("application/json")]
    public async Task<IActionResult> Create([FromBody] CreateVehicleCommandRequest request, CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        CreateVehicleCommandResponse result = await _mediator.Send(new CreateVehicleCommand(request, userId), cancellationToken);
        return Created(string.Empty, ApiResponse<CreateVehicleCommandResponse>.Ok(result));
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<UpdateVehicleCommandResponse>), (int)HttpStatusCode.OK)]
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
        return Ok(ApiResponse<UpdateVehicleCommandResponse>.Ok(result));
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<bool>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> Delete([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        await _mediator.Send(new DeleteVehicleCommand(id, userId), cancellationToken);
        return Ok(ApiResponse<bool>.Ok(true));
    }

    [HttpGet("{id:guid}/details")]
    [ProducesResponseType(typeof(ApiResponse<VehicleDetailsResponse?>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> GetDetails([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        VehicleDetailsResponse? result = await _mediator.Send(new GetVehicleDetailsQuery(id, userId), cancellationToken);
        return Ok(ApiResponse<VehicleDetailsResponse?>.Ok(result));
    }

    [HttpPut("{id:guid}/details")]
    [ProducesResponseType(typeof(ApiResponse<SaveVehicleDetailsCommandResponse>), (int)HttpStatusCode.Created)]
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
        return Created(string.Empty, ApiResponse<SaveVehicleDetailsCommandResponse>.Ok(result));
    }

    [HttpGet("{id:guid}/reminders")]
    [ProducesResponseType(typeof(ApiResponse<VehicleRemindersResponse?>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> GetReminders([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        VehicleRemindersResponse? result = await _mediator.Send(new GetVehicleRemindersQuery(id, userId), cancellationToken);
        return Ok(ApiResponse<VehicleRemindersResponse?>.Ok(result));
    }

    [HttpPut("{id:guid}/reminders")]
    [ProducesResponseType(typeof(ApiResponse<SaveVehicleRemindersCommandResponse>), (int)HttpStatusCode.OK)]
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
        return Ok(ApiResponse<SaveVehicleRemindersCommandResponse>.Ok(result));
    }

    [HttpPost("{id:guid}/transfer")]
    [ProducesResponseType(typeof(ApiResponse<bool>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [Produces("application/json")]
    public async Task<IActionResult> Transfer(
        [FromRoute] Guid id,
        [FromBody] TransferVehicleCommandRequest request,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        bool result = await _mediator.Send(new TransferVehicleCommand(id, userId, request), cancellationToken);
        return Ok(ApiResponse<bool>.Ok(result));
    }

    [HttpGet("{id:guid}/repairs")]
    [ProducesResponseType(typeof(ApiResponse<IEnumerable<RepairResponse>>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> GetRepairs([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        IEnumerable<RepairResponse> result = await _mediator.Send(new ListVehicleRepairsQuery(id, userId), cancellationToken);
        return Ok(ApiResponse<IEnumerable<RepairResponse>>.Ok(result));
    }

    [HttpGet("{id:guid}/photos")]
    [ProducesResponseType(typeof(ApiResponse<IEnumerable<VehiclePhotoResponse>>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> GetPhotos([FromRoute] Guid id, CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        IEnumerable<VehiclePhotoResponse> result = await _mediator.Send(new ListVehiclePhotosQuery(id, userId), cancellationToken);
        return Ok(ApiResponse<IEnumerable<VehiclePhotoResponse>>.Ok(result));
    }

    [HttpPost("{id:guid}/photos")]
    [ProducesResponseType(typeof(ApiResponse<UploadVehiclePhotoCommandResponse>), (int)HttpStatusCode.Created)]
    [ProducesResponseType((int)HttpStatusCode.BadRequest)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [Produces("application/json")]
    public async Task<IActionResult> UploadPhoto(
        [FromRoute] Guid id,
        IFormFile file,
        CancellationToken cancellationToken)
    {
        if (file is null || file.Length == 0)
        {
            return BadRequest(ApiResponse<bool>.Fail("No file provided."));
        }

        if (file.Length > 5 * 1024 * 1024)
        {
            return BadRequest(ApiResponse<bool>.Fail("File size exceeds 5 MB limit."));
        }

        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;

        using Stream stream = file.OpenReadStream();
        UploadVehiclePhotoCommandResponse result = await _mediator.Send(
            new UploadVehiclePhotoCommand(id, userId, stream, file.FileName, file.ContentType),
            cancellationToken);

        return Created(string.Empty, ApiResponse<UploadVehiclePhotoCommandResponse>.Ok(result));
    }

    [HttpDelete("{id:guid}/photos/{photoId:guid}")]
    [ProducesResponseType(typeof(ApiResponse<bool>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [ProducesResponseType((int)HttpStatusCode.Unauthorized)]
    [Produces("application/json")]
    public async Task<IActionResult> DeletePhoto(
        [FromRoute] Guid id,
        [FromRoute] Guid photoId,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        bool result = await _mediator.Send(new DeleteVehiclePhotoCommand(photoId, id, userId), cancellationToken);
        return Ok(ApiResponse<bool>.Ok(result));
    }

    [HttpPut("{id:guid}/photos/{photoId:guid}/default")]
    [ProducesResponseType(typeof(ApiResponse<bool>), (int)HttpStatusCode.OK)]
    [ProducesResponseType((int)HttpStatusCode.NotFound)]
    [ProducesResponseType((int)HttpStatusCode.Unauthorized)]
    [Produces("application/json")]
    public async Task<IActionResult> SetDefaultPhoto(
        [FromRoute] Guid id,
        [FromRoute] Guid photoId,
        CancellationToken cancellationToken)
    {
        Guid userId = User.GetUserLogged().UserIdentifier ?? Guid.Empty;
        bool result = await _mediator.Send(new SetDefaultVehiclePhotoCommand(photoId, id, userId), cancellationToken);
        return Ok(ApiResponse<bool>.Ok(result));
    }
}
