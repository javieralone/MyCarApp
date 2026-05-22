using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;

namespace MyCarApp.Queries.Repairs.List;

public class ListVehicleRepairsQueryHandler : IRequestHandler<ListVehicleRepairsQuery, IEnumerable<RepairResponse>>
{
    private readonly IRepairRepository _repairRepository;
    private readonly IVehicleRepository _vehicleRepository;

    public ListVehicleRepairsQueryHandler(
        IRepairRepository repairRepository,
        IVehicleRepository vehicleRepository)
    {
        _repairRepository = repairRepository;
        _vehicleRepository = vehicleRepository;
    }

    public async Task<IEnumerable<RepairResponse>> Handle(
        ListVehicleRepairsQuery request, CancellationToken cancellationToken)
    {
        Vehicle? vehicle = await _vehicleRepository.GetByIdAsync(request.VehicleId, request.UserId, cancellationToken);
        if (vehicle is null)
        {
            throw new KeyNotFoundException($"Vehicle {request.VehicleId} not found.");
        }

        IEnumerable<Repair> repairs = await _repairRepository
            .GetByVehicleIdAsync(request.VehicleId, cancellationToken);

        return repairs.Select(r => new RepairResponse(
            Id: r.Id,
            VehicleId: r.VehicleId,
            WorkshopId: r.WorkshopId,
            WorkshopName: r.WorkshopName,
            RepairDate: r.RepairDate,
            Description: r.Description,
            Cost: r.Cost,
            Notes: r.Notes));
    }
}
