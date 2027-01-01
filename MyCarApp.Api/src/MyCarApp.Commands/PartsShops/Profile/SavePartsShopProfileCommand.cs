using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Commands.PartsShops.Profile;

public record SavePartsShopProfileCommand(
    Guid UserId,
    string Name,
    string Address,
    string PhoneNumber,
    IReadOnlyList<string> SupportedBrands,
    IReadOnlyList<PartRequestCategory> SupportedCategories)
    : IRequest<PartsShopProfileResponse>;

public record PartsShopProfileResponse(
    Guid Id,
    string Name,
    string Address,
    string PhoneNumber,
    string Email,
    IReadOnlyList<string> SupportedBrands,
    IReadOnlyList<PartRequestCategory> SupportedCategories);
