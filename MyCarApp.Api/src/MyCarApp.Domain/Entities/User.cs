using MyCarApp.Domain.Entities.Abstractions;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Domain.Entities;

public class User : EntityBase
{
    public string Name { get; set; }
    public string Email { get; set; }
    public string Password { get; set; }
    public UserType UserType { get; set; } = UserType.Customer;

    public User()
    {
        Id = Guid.NewGuid();
    }
}
