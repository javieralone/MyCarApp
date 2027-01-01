using MyCarApp.Commands.Workshops.PartRequests.Create;
using MyCarApp.Commands.Workshops.PartRequests.Delete;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Interfaces;
using NSubstitute;
using System;
using System.Threading;
using System.Threading.Tasks;
using Xunit;
using VehicleDetailsEntity = MyCarApp.Domain.Entities.VehicleDetails;

namespace MyCarApp.Commands.Tests.Workshops;

public class WorkshopPartRequestCommandHandlerShould
{
    [Fact]
    public async Task SavePartRequestWithVehicleDetailsSnapshot()
    {
        Guid ownerId = Guid.NewGuid();
        Workshop workshop = Workshop.Create("Garage", "Street 1", "123", "garage@example.com", 0, 0, ownerId);
        Vehicle vehicle = Vehicle.Create(ownerId, "Ford", "Focus", "ABC123", null, 2020, 10000, VehicleType.Car);
        WorkshopVehicleEntry entry = WorkshopVehicleEntry.Create(workshop.Id, vehicle.Id);
        entry.Vehicle = vehicle;
        VehicleDetailsEntity vehicleDetails = VehicleDetailsEntity.Create(vehicle.Id);
        vehicleDetails.Update("CHASSIS-123", "ENGINE-456", null, null, null, "Gasoline", "Manual", null);

        IWorkshopRepository workshops = Substitute.For<IWorkshopRepository>();
        IWorkshopVehicleEntryRepository entries = Substitute.For<IWorkshopVehicleEntryRepository>();
        IVehicleDetailsRepository details = Substitute.For<IVehicleDetailsRepository>();
        IPartRequestRepository requests = Substitute.For<IPartRequestRepository>();
        IPhotoStorageService photos = Substitute.For<IPhotoStorageService>();
        workshops.GetByOwnerUserIdAsync(ownerId, Arg.Any<CancellationToken>()).Returns(workshop);
        entries.GetByWorkshopAndVehicleIdAsync(workshop.Id, vehicle.Id, Arg.Any<CancellationToken>())
            .Returns(entry);
        details.GetByVehicleIdAsync(vehicle.Id, Arg.Any<CancellationToken>()).Returns(vehicleDetails);

        CreateWorkshopPartRequestCommandHandler handler = new(
            workshops, entries, details, requests, photos);
        WorkshopPartRequestResponse? result = await handler.Handle(
            new CreateWorkshopPartRequestCommand(
                ownerId, vehicle.Id, PartRequestCategory.Brakes,
                " Front brake pads ", " Need a quote ", null, null),
            CancellationToken.None);

        Assert.NotNull(result);
        await requests.Received(1).AddAsync(
            Arg.Is<PartRequest>(request =>
                request.WorkshopId == workshop.Id
                && request.VehicleId == vehicle.Id
                && request.Title == "Front brake pads"
                && request.Category == PartRequestCategory.Brakes
                && request.Description == "Need a quote"
                && request.VehicleBrand == "Ford"
                && request.VehicleModel == "Focus"
                && request.ChassisNumber == "CHASSIS-123"
                && request.EngineNumber == "ENGINE-456"
                && request.Year == 2020
                && request.FuelType == "Gasoline"
                && request.TransmissionType == "Manual"),
            Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task RejectPartRequestForVehicleNotCurrentlyAtWorkshop()
    {
        Guid ownerId = Guid.NewGuid();
        Guid vehicleId = Guid.NewGuid();
        Workshop workshop = Workshop.Create("Garage", "Street 1", "123", "garage@example.com", 0, 0, ownerId);
        IWorkshopRepository workshops = Substitute.For<IWorkshopRepository>();
        IWorkshopVehicleEntryRepository entries = Substitute.For<IWorkshopVehicleEntryRepository>();
        IVehicleDetailsRepository details = Substitute.For<IVehicleDetailsRepository>();
        IPartRequestRepository requests = Substitute.For<IPartRequestRepository>();
        IPhotoStorageService photos = Substitute.For<IPhotoStorageService>();
        workshops.GetByOwnerUserIdAsync(ownerId, Arg.Any<CancellationToken>()).Returns(workshop);
        entries.GetByWorkshopAndVehicleIdAsync(workshop.Id, vehicleId, Arg.Any<CancellationToken>())
            .Returns((WorkshopVehicleEntry?)null);

        CreateWorkshopPartRequestCommandHandler handler = new(
            workshops, entries, details, requests, photos);
        WorkshopPartRequestResponse? result = await handler.Handle(
            new CreateWorkshopPartRequestCommand(
                ownerId, vehicleId, PartRequestCategory.Brakes, "Brake pads", null, null, null),
            CancellationToken.None);

        Assert.Null(result);
        await requests.DidNotReceive().AddAsync(
            Arg.Any<PartRequest>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task DeleteOwnedPartRequestAndItsPhoto()
    {
        Guid ownerId = Guid.NewGuid();
        Workshop workshop = Workshop.Create("Garage", "Street 1", "123", "garage@example.com", 0, 0, ownerId);
        PartRequest request = PartRequest.Create(
            workshop.Id,
            Vehicle.Create(ownerId, "Ford", "Focus", "ABC123", null, 2020, 10000, VehicleType.Car),
            null,
            PartRequestCategory.Brakes,
            "Brake pads",
            null);
        request.PhotoUrl = "https://files.example/vehicle/part-request%20one.jpg";
        IWorkshopRepository workshops = Substitute.For<IWorkshopRepository>();
        IPartRequestRepository requests = Substitute.For<IPartRequestRepository>();
        IPhotoStorageService photos = Substitute.For<IPhotoStorageService>();
        workshops.GetByOwnerUserIdAsync(ownerId, Arg.Any<CancellationToken>()).Returns(workshop);
        requests.GetByIdForWorkshopAsync(workshop.Id, request.VehicleId, request.Id, Arg.Any<CancellationToken>())
            .Returns(request);

        DeleteWorkshopPartRequestCommandHandler handler = new(workshops, requests, photos);
        bool deleted = await handler.Handle(
            new DeleteWorkshopPartRequestCommand(ownerId, request.VehicleId, request.Id),
            CancellationToken.None);

        Assert.True(deleted);
        Assert.True(request.IsDeleted);
        await photos.Received(1).DeleteAsync(
            "part-request one.jpg", request.VehicleId, Arg.Any<CancellationToken>());
        await requests.Received(1).UpdateAsync(request, Arg.Any<CancellationToken>());
    }
}
