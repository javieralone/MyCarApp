using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Commands.Workshops.Services;

public record SaveMyWorkshopServicesCommand(
    Guid UserId,
    IReadOnlyList<ServiceType> Services) : IRequest<IReadOnlyList<ServiceType>>;
