using MediatR;

namespace MyCarApp.Commands.Workshops.PartRequests.Delete;

public record DeleteWorkshopPartRequestCommand(
    Guid UserId, Guid VehicleId, Guid PartRequestId) : IRequest<bool>;
