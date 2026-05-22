using MediatR;

namespace MyCarApp.Queries.Users.GetProfile;

public record GetUserProfileQuery(Guid UserId) : IRequest<UserProfileResponse>;
