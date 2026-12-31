using MyCarApp.Domain.Enumerations;
using MyCarApp.Queries.Workshops.ServiceTypes;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Xunit;

namespace MyCarApp.Tests.Unit;

public class GetWorkshopServiceTypesQueryHandlerShould
{
    [Fact]
    public async Task ReturnTheSupportedWorkshopServicesInOrderWithEnglishLabels()
    {
        GetServiceTypesQueryHandler handler = new();

        ServiceTypeResponse[] serviceTypes = (await handler.Handle(
            new GetServiceTypesQuery(), CancellationToken.None)).ToArray();

        Assert.Collection(
            serviceTypes,
            service => AssertService(service, ServiceType.GeneralMechanics, "General mechanics"),
            service => AssertService(service, ServiceType.OilChange, "Oil change"),
            service => AssertService(service, ServiceType.FrontEndSuspension, "Front-end suspension"),
            service => AssertService(service, ServiceType.Engine, "Engine"),
            service => AssertService(service, ServiceType.AlignmentAndBalancing, "Alignment and balancing"),
            service => AssertService(service, ServiceType.ElectricalWork, "Electrical work"),
            service => AssertService(service, ServiceType.BatteryReplacement, "Battery replacement"),
            service => AssertService(service, ServiceType.RadiatorCleaning, "Radiator cleaning"),
            service => AssertService(service, ServiceType.AutomaticTransmissionService, "Automatic transmission service"),
            service => AssertService(service, ServiceType.PerformanceTuning, "Performance tuning"),
            service => AssertService(service, ServiceType.ExhaustSystemReplacement, "Exhaust system replacement"));
    }

    private static void AssertService(
        ServiceTypeResponse actual, ServiceType expectedKey, string expectedLabel)
    {
        Assert.Equal(expectedKey.ToString(), actual.Key);
        Assert.Equal(expectedLabel, actual.Label);
    }
}
