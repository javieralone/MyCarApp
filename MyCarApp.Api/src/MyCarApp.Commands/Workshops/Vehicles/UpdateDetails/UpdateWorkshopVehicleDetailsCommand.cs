using MediatR;
using MyCarApp.Domain.Enumerations;

namespace MyCarApp.Commands.Workshops.Vehicles.UpdateDetails;

public record UpdateWorkshopVehicleDetailsCommand(
    Guid UserId,
    Guid VehicleId,
    int Year,
    int Mileage,
    string? ChasisNumber,
    string? EngineNumber,
    OilType? OilType,
    string? OilSAE,
    string? AirPressure,
    string? FuelType,
    string? TransmissionType,
    string? AcRefrigerantCode) : IRequest<bool>;
