using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Commands.PartsShops.Profile;

public class SavePartsShopProfileCommandHandler
    : IRequestHandler<SavePartsShopProfileCommand, PartsShopProfileResponse>
{
    private readonly IPartsShopRepository _partsShopRepository;
    private readonly IUserRepository _userRepository;

    public SavePartsShopProfileCommandHandler(
        IPartsShopRepository partsShopRepository,
        IUserRepository userRepository)
    {
        _partsShopRepository = partsShopRepository;
        _userRepository = userRepository;
    }

    public async Task<PartsShopProfileResponse> Handle(
        SavePartsShopProfileCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByIdAsync(request.UserId, cancellationToken);
        if (user is null)
            throw new KeyNotFoundException($"User {request.UserId} not found.");

        PartsShop? shop = await _partsShopRepository.GetByUserIdAsync(request.UserId, cancellationToken);
        bool isNew = shop is null;
        if (shop is null)
        {
            shop = new PartsShop
            {
                Id = Guid.NewGuid(),
                UserId = request.UserId,
                CreationTime = DateTime.UtcNow,
                IsDeleted = false,
            };
        }

        shop.Name = request.Name.Trim();
        shop.Address = request.Address.Trim();
        shop.PhoneNumber = request.PhoneNumber.Trim();
        shop.Email = user.Email;
        shop.SupportedBrands = string.Join(',', request.SupportedBrands
            .Where(brand => !string.IsNullOrWhiteSpace(brand))
            .Select(brand => brand.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase));
        shop.SupportedCategories = string.Join(',', request.SupportedCategories.Distinct());

        if (isNew)
            await _partsShopRepository.AddAsync(shop, cancellationToken);
        else
        {
            shop.LastModificationTime = DateTime.UtcNow;
            await _partsShopRepository.UpdateAsync(shop, cancellationToken);
        }

        return new PartsShopProfileResponse(
            shop.Id,
            shop.Name,
            shop.Address,
            shop.PhoneNumber,
            shop.Email,
            shop.GetSupportedBrandList(),
            shop.GetSupportedCategoryList());
    }
}
