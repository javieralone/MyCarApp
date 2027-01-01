using MediatR;

namespace MyCarApp.Commands.Workshops.Vehicles.UpdateRepair;

public record UpdateWorkshopRepairCommand(
    Guid UserId,
    Guid VehicleId,
    Guid RepairId,
    string Title,
    DateTime RepairDate,
    string Description,
    int Mileage,
    double Cost,
    string? Notes,
    Stream? InvoiceImage,
    string? InvoiceImageContentType) : IRequest<WorkshopRepairCommandResponse?>;
