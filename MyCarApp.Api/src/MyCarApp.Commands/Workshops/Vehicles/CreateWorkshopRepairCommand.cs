using MediatR;

namespace MyCarApp.Commands.Workshops.Vehicles;

public record CreateWorkshopRepairCommand(
    Guid UserId,
    Guid VehicleId,
    string Title,
    DateTime RepairDate,
    string Description,
    int Mileage,
    double Cost,
    string? Notes,
    Stream? InvoiceImage,
    string? InvoiceImageContentType) : IRequest<WorkshopRepairCommandResponse?>;

public record WorkshopRepairCommandResponse(
    Guid Id,
    string Title,
    DateTime RepairDate,
    string Description,
    int Mileage,
    double Cost,
    string? Notes,
    string? InvoiceImageUrl);
