using MediatR;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Queries.Repairs.List;

namespace MyCarApp.Queries.Repairs.Get;

public class GetRepairQueryHandler : IRequestHandler<GetRepairQuery, RepairResponse>
{
    private readonly IRepairRepository _repairRepository;

    public GetRepairQueryHandler(IRepairRepository repairRepository)
    {
        _repairRepository = repairRepository;
    }

    public async Task<RepairResponse> Handle(GetRepairQuery request, CancellationToken cancellationToken)
    {
        Repair? repair = await _repairRepository.GetByIdAsync(request.RepairId, cancellationToken);
        if (repair is null)
        {
            throw new KeyNotFoundException($"Repair {request.RepairId} not found.");
        }

        return new RepairResponse(
            Id: repair.Id,
            VehicleId: repair.VehicleId,
            WorkshopId: repair.WorkshopId,
            WorkshopName: repair.WorkshopName,
            RepairDate: repair.RepairDate,
            Description: repair.Description,
            Cost: repair.Cost,
            Notes: repair.Notes);
    }
}
