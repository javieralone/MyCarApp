namespace MyCarApp.Queries.Vehicles;

public record VehicleResponse(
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
    string? NextAppointment,
    Guid? PendingTransferId,
    ActiveRepairInfo? ActiveRepair,
    bool HasActiveAppointment = false
);
