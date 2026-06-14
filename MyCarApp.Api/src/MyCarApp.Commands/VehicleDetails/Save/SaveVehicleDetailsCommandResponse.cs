namespace MyCarApp.Commands.VehicleDetails.Save;

public record SaveVehicleDetailsCommandResponse(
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
