namespace MyCarApp.Queries.VehicleDetails.Get;

public record VehicleDetailsResponse(
    Guid Id,
    Guid VehicleId,
    string? ChasisNumber,
    string? EngineNumber,
    string? OilType,
    string? OilSAE,
    string? AirPressure,
    string? FuelType,
    string? TransmissionType,
    string? AcRefrigerantCode
);
