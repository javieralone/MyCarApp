using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Queries.Workshops.Services;

public record GetMyWorkshopServicesQuery(Guid UserId) : IRequest<IReadOnlyList<ServiceType>?>;
