using MediatR;

namespace MyCarApp.Queries.Workshops.ServiceTypes;

public record GetServiceTypesQuery() : IRequest<IEnumerable<ServiceTypeResponse>>;
