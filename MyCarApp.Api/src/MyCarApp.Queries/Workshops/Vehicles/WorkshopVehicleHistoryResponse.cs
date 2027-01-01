namespace MyCarApp.Queries.Workshops.Vehicles;

public record WorkshopVehicleHistoryResponse(
    Guid Id,
    string Title,
    DateTime RepairDate,
    string Description,
    int? Mileage);
