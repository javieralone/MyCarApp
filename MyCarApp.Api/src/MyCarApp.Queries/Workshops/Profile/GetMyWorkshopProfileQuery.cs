using MediatR;

namespace MyCarApp.Queries.Workshops.Profile;

public record GetMyWorkshopProfileQuery(Guid UserId) : IRequest<WorkshopProfileResponse?>;
