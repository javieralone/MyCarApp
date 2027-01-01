using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Commands.Workshops.PartRequests.Create;

public record CreateWorkshopPartRequestCommand(
    Guid UserId,
    Guid VehicleId,
    PartRequestCategory Category,
    string Title,
    string? Description,
    Stream? Photo,
    string? PhotoContentType) : IRequest<WorkshopPartRequestResponse?>;

public record WorkshopPartRequestResponse(
    Guid Id,
    string Title,
    PartRequestCategory Category,
    string? Description,
    string? PhotoUrl,
    DateTime? CreatedAt);
