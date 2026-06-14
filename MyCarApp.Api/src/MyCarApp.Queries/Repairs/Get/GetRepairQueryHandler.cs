using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Queries.Repairs.List;

namespace MyCarApp.Queries.Repairs.Get;

public class GetRepairQueryHandler : IRequestHandler<GetRepairQuery, RepairResponse>
{
    private readonly IRepairRepository _repairRepository;
    private readonly IVehicleRepository _vehicleRepository;

    public GetRepairQueryHandler(IRepairRepository repairRepository, IVehicleRepository vehicleRepository)
    {
        _repairRepository = repairRepository;
        _vehicleRepository = vehicleRepository;
    }

    public async Task<RepairResponse> Handle(GetRepairQuery request, CancellationToken cancellationToken)
    {
        Vehicle? vehicle = await _vehicleRepository.GetByIdAsync(request.VehicleId, request.UserId, cancellationToken);
        if (vehicle is null)
        {
            throw new KeyNotFoundException($"Vehicle {request.VehicleId} not found.");
        }

        Repair? repair = await _repairRepository.GetByIdAsync(request.RepairId, cancellationToken);
        if (repair is null || repair.VehicleId != request.VehicleId)
        {
            throw new KeyNotFoundException($"Repair {request.RepairId} not found.");
        }

        return new RepairResponse(
            Id: repair.Id,
            VehicleId: repair.VehicleId,
            WorkshopId: repair.WorkshopId,
            WorkshopName: repair.WorkshopName,
            Title: repair.Title,
            RepairDate: repair.RepairDate,
            Description: repair.Description,
            Cost: repair.Cost,
            Notes: repair.Notes);
    }
}
