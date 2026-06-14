namespace MyCarApp.Commands.Vehicles.Update;

public record UpdateVehicleCommandResponse(
    Guid Guid,
    string Brand,
    string Model,
    int Year,
    int Mileage,
    string? Alias,
    string? LastUpdate,
    string LicensePlate,
    string? Photo,
    string Status,
    string Type,
    string? NextAppointment
);
