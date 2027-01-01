namespace MyCarApp.Queries.Workshops.Vehicles;

public record WorkshopRepairResponse(
    Guid Id,
    string Title,
    DateTime RepairDate,
    string Description,
    int Mileage,
    double Cost,
    string? Notes,
    string? InvoiceImageUrl);
