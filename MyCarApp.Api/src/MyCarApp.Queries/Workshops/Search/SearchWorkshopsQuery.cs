using MediatR;

namespace MyCarApp.Queries.Workshops.Search;

public record SearchWorkshopsQuery(SearchWorkshopsRequest Request) : IRequest<IEnumerable<WorkshopResponse>>;
