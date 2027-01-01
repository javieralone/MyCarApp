namespace MyCarApp.Queries.Workshops.Vehicles;

public record WorkshopVehicleDetailsResponse(
    Guid Id,
    string Brand,
    string Model,
    int Year,
    int Mileage,
    string LicensePlate,
    string? Photo,
    string VehicleType,
    string Status,
    string OwnerName,
    string? OwnerPhone,
    string? ChasisNumber,
    string? EngineNumber,
    string? OilType,
    string? OilSAE,
    string? AirPressure,
    string? FuelType,
    string? TransmissionType,
    string? AcRefrigerantCode);
