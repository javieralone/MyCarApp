using MyCarApp.Domain.Entities.Abstractions;

namespace MyCarApp.Domain.Entities;

public class User : EntityBase
{
    public string Name { get; set; }
    public string Email { get; set; }
    public string Password { get; set; }

    public User()
    {
        Id = Guid.NewGuid();
    }
}
