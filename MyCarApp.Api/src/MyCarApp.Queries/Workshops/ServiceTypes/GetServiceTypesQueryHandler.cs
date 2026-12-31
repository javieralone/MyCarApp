using MediatR;
using MyCarApp.Domain.Enumerations;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace MyCarApp.Queries.Workshops.ServiceTypes;

public class GetServiceTypesQueryHandler : IRequestHandler<GetServiceTypesQuery, IEnumerable<ServiceTypeResponse>>
{
    public Task<IEnumerable<ServiceTypeResponse>> Handle(
        GetServiceTypesQuery request, CancellationToken cancellationToken)
    {
        IEnumerable<ServiceTypeResponse> serviceTypes = Enum.GetValues<ServiceType>()
            .Select(s => new ServiceTypeResponse(
                Key: s.ToString(),
                Label: GetLabel(s)));

        return Task.FromResult(serviceTypes);
    }

    private static string GetLabel(ServiceType serviceType) =>
        serviceType switch
        {
            ServiceType.GeneralMechanics => "General mechanics",
            ServiceType.OilChange => "Oil change",
            ServiceType.FrontEndSuspension => "Front-end suspension",
            ServiceType.Engine => "Engine",
            ServiceType.AlignmentAndBalancing => "Alignment and balancing",
            ServiceType.ElectricalWork => "Electrical work",
            ServiceType.BatteryReplacement => "Battery replacement",
            ServiceType.RadiatorCleaning => "Radiator cleaning",
            ServiceType.AutomaticTransmissionService => "Automatic transmission service",
            ServiceType.PerformanceTuning => "Performance tuning",
            ServiceType.ExhaustSystemReplacement => "Exhaust system replacement",
            _ => throw new ArgumentOutOfRangeException(nameof(serviceType), serviceType, null),
        };
}
