using MyCarApp.Domain.Entities.Abstractions;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Domain.Entities;

public class User : EntityBase
{
    public string Name { get; set; }
    public string Email { get; set; }
    public string Password { get; set; }
    public string? PhoneNumber { get; set; }
    public UserType UserType { get; set; } = UserType.Customer;
    public string PreferredLanguage { get; set; } = "en";
    public bool DarkMode { get; set; }

    public User()
    {
        Id = Guid.NewGuid();
    }
}
