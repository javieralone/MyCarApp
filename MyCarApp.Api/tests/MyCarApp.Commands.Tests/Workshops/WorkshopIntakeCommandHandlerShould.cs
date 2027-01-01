using MyCarApp.Commands.Workshops.Vehicles;
using MyCarApp.Commands.Workshops.Vehicles.DeleteRepair;
using MyCarApp.Commands.Workshops.Vehicles.UpdateDetails;
using MyCarApp.Domain.Entities;
using MyCarApp.Domain.Enumerations;
using MyCarApp.Domain.Interfaces;
using NSubstitute;
using System;
using System.IO;
using System.Threading;
using System.Threading.Tasks;
using Xunit;
using VehicleDetailsEntity = MyCarApp.Domain.Entities.VehicleDetails;

namespace MyCarApp.Commands.Tests.Workshops;

public class WorkshopIntakeCommandHandlerShould
{
    [Fact]
    public async Task AddRegisteredVehicleToWorkshopAsCheckedIn()
    {
        Guid ownerId = Guid.NewGuid();
        Workshop workshop = Workshop.Create("Garage", "Street 1", "123", "garage@example.com", 0, 0, ownerId);
        Vehicle vehicle = Vehicle.Create(ownerId, "Ford", "Focus", "ABC123", null, 2020, 10000, VehicleType.Car);
        IWorkshopRepository workshops = Substitute.For<IWorkshopRepository>();
        IVehicleRepository vehicles = Substitute.For<IVehicleRepository>();
        IWorkshopVehicleEntryRepository entries = Substitute.For<IWorkshopVehicleEntryRepository>();
        IRepairRepository repairs = Substitute.For<IRepairRepository>();
        workshops.GetByOwnerUserIdAsync(ownerId, Arg.Any<CancellationToken>()).Returns(workshop);
        vehicles.GetByLicensePlateAsync("ABC123", Arg.Any<CancellationToken>()).Returns(vehicle);
        entries.GetByWorkshopAndVehicleIdAsync(workshop.Id, vehicle.Id, Arg.Any<CancellationToken>())
            .Returns((WorkshopVehicleEntry?)null);

        IntakeWorkshopVehicleCommandHandler handler = new(workshops, vehicles, entries, repairs);
        IntakeWorkshopVehicleResult? result = await handler.Handle(
            new IntakeWorkshopVehicleCommand(ownerId, " abc123 "), CancellationToken.None);

        Assert.NotNull(result);
        Assert.True(result.Created);
        Assert.Equal(VehicleStatus.CheckedIn, result.Vehicle.Status);
        Assert.Equal(vehicle.Id, result.Vehicle.Id);
        await vehicles.Received(1).GetByLicensePlateAsync("ABC123", Arg.Any<CancellationToken>());
        await entries.Received(1).AddAsync(
            Arg.Is<WorkshopVehicleEntry>(entry =>
                entry.WorkshopId == workshop.Id
                && entry.VehicleId == vehicle.Id
                && entry.Status == VehicleStatus.CheckedIn),
            Arg.Any<CancellationToken>());
    }

    [Fact]
    public void AllowWorkshopVehicleStatusToAdvanceSequentially()
    {
        WorkshopVehicleEntry entry = WorkshopVehicleEntry.Create(Guid.NewGuid(), Guid.NewGuid());

        Assert.True(entry.TryTransitionTo(VehicleStatus.InRepair));
        Assert.True(entry.TryTransitionTo(VehicleStatus.ReadyForPickup));
        Assert.True(entry.TryTransitionTo(VehicleStatus.PickedUp));
        Assert.Equal(VehicleStatus.PickedUp, entry.Status);
    }

    [Fact]
    public void RejectWorkshopVehicleStatusThatSkipsAStage()
    {
        WorkshopVehicleEntry entry = WorkshopVehicleEntry.Create(Guid.NewGuid(), Guid.NewGuid());

        Assert.False(entry.TryTransitionTo(VehicleStatus.ReadyForPickup));
        Assert.Equal(VehicleStatus.CheckedIn, entry.Status);
    }

    [Fact]
    public async Task UpdateVehicleDetailsOnlyForAVehicleCurrentlyEnteredAtTheWorkshop()
    {
        Guid ownerId = Guid.NewGuid();
        Workshop workshop = Workshop.Create("Garage", "Street 1", "123", "garage@example.com", 0, 0, ownerId);
        Vehicle vehicle = Vehicle.Create(ownerId, "Ford", "Focus", "ABC123", null, 2020, 10000, VehicleType.Car);
        WorkshopVehicleEntry entry = WorkshopVehicleEntry.Create(workshop.Id, vehicle.Id);
        entry.Vehicle = vehicle;
        VehicleDetailsEntity details = VehicleDetailsEntity.Create(vehicle.Id);
        IWorkshopRepository workshops = Substitute.For<IWorkshopRepository>();
        IWorkshopVehicleEntryRepository entries = Substitute.For<IWorkshopVehicleEntryRepository>();
        IVehicleDetailsRepository vehicleDetails = Substitute.For<IVehicleDetailsRepository>();
        workshops.GetByOwnerUserIdAsync(ownerId, Arg.Any<CancellationToken>()).Returns(workshop);
        entries.GetByWorkshopAndVehicleIdAsync(workshop.Id, vehicle.Id, Arg.Any<CancellationToken>())
            .Returns(entry);
        vehicleDetails.GetByVehicleIdAsync(vehicle.Id, Arg.Any<CancellationToken>()).Returns(details);

        UpdateWorkshopVehicleDetailsCommandHandler handler = new(workshops, entries, vehicleDetails);
        bool updated = await handler.Handle(
            new UpdateWorkshopVehicleDetailsCommand(
                ownerId, vehicle.Id, 2022, 12000, "CHASSIS-1", "ENGINE-1",
                OilType.SemiSynthetic, "5W-30", "32 PSI", "Gasoline", "Manual", "R-134a"),
            CancellationToken.None);

        Assert.True(updated);
        Assert.Equal(2022, vehicle.Year);
        Assert.Equal(12000, vehicle.Mileage);
        Assert.Equal("CHASSIS-1", details.ChasisNumber);
        Assert.Equal(OilType.SemiSynthetic, details.OilType);
        await vehicleDetails.Received(1).UpsertAsync(details, Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task DoNotUpdateVehicleDetailsWhenVehicleIsNotEnteredAtWorkshop()
    {
        Guid ownerId = Guid.NewGuid();
        Guid vehicleId = Guid.NewGuid();
        Workshop workshop = Workshop.Create("Garage", "Street 1", "123", "garage@example.com", 0, 0, ownerId);
        IWorkshopRepository workshops = Substitute.For<IWorkshopRepository>();
        IWorkshopVehicleEntryRepository entries = Substitute.For<IWorkshopVehicleEntryRepository>();
        IVehicleDetailsRepository vehicleDetails = Substitute.For<IVehicleDetailsRepository>();
        workshops.GetByOwnerUserIdAsync(ownerId, Arg.Any<CancellationToken>()).Returns(workshop);
        entries.GetByWorkshopAndVehicleIdAsync(workshop.Id, vehicleId, Arg.Any<CancellationToken>())
            .Returns((WorkshopVehicleEntry?)null);

        UpdateWorkshopVehicleDetailsCommandHandler handler = new(workshops, entries, vehicleDetails);
        bool updated = await handler.Handle(
            new UpdateWorkshopVehicleDetailsCommand(
                ownerId, vehicleId, 2022, 12000, null, null, null, null, null, null, null, null),
            CancellationToken.None);

        Assert.False(updated);
        await vehicleDetails.DidNotReceive().UpsertAsync(
            Arg.Any<VehicleDetailsEntity>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task SoftDeleteCurrentRepairAndItsInvoice()
    {
        Guid ownerId = Guid.NewGuid();
        Workshop workshop = Workshop.Create("Garage", "Street 1", "123", "garage@example.com", 0, 0, ownerId);
        Vehicle vehicle = Vehicle.Create(ownerId, "Ford", "Focus", "ABC123", null, 2020, 10000, VehicleType.Car);
        WorkshopVehicleEntry entry = WorkshopVehicleEntry.Create(workshop.Id, vehicle.Id);
        Repair repair = Repair.Create(
            vehicle.Id, workshop.Id, workshop.Name, "Oil change", DateTime.UtcNow, "Changed oil", 5000, null);
        repair.IsDraft = true;
        repair.InvoiceImageUrl = "https://files.example/photos/invoice%20one.jpg";
        IWorkshopRepository workshops = Substitute.For<IWorkshopRepository>();
        IWorkshopVehicleEntryRepository entries = Substitute.For<IWorkshopVehicleEntryRepository>();
        IRepairRepository repairs = Substitute.For<IRepairRepository>();
        IPhotoStorageService photos = Substitute.For<IPhotoStorageService>();
        workshops.GetByOwnerUserIdAsync(ownerId, Arg.Any<CancellationToken>()).Returns(workshop);
        entries.GetByWorkshopAndVehicleIdAsync(workshop.Id, vehicle.Id, Arg.Any<CancellationToken>())
            .Returns(entry);
        repairs.GetDraftByIdAsync(repair.Id, vehicle.Id, workshop.Id, Arg.Any<CancellationToken>())
            .Returns(repair);

        DeleteWorkshopRepairCommandHandler handler = new(workshops, entries, repairs, photos);
        bool deleted = await handler.Handle(
            new DeleteWorkshopRepairCommand(ownerId, vehicle.Id, repair.Id),
            CancellationToken.None);

        Assert.True(deleted);
        Assert.True(repair.IsDeleted);
        await photos.Received(1).DeleteAsync("invoice one.jpg", vehicle.Id, Arg.Any<CancellationToken>());
        await repairs.Received(1).UpdateAsync(repair, Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task DoNotDeleteRepairThatIsNotACurrentDraft()
    {
        Guid ownerId = Guid.NewGuid();
        Guid vehicleId = Guid.NewGuid();
        Guid repairId = Guid.NewGuid();
        Workshop workshop = Workshop.Create("Garage", "Street 1", "123", "garage@example.com", 0, 0, ownerId);
        WorkshopVehicleEntry entry = WorkshopVehicleEntry.Create(workshop.Id, vehicleId);
        IWorkshopRepository workshops = Substitute.For<IWorkshopRepository>();
        IWorkshopVehicleEntryRepository entries = Substitute.For<IWorkshopVehicleEntryRepository>();
        IRepairRepository repairs = Substitute.For<IRepairRepository>();
        IPhotoStorageService photos = Substitute.For<IPhotoStorageService>();
        workshops.GetByOwnerUserIdAsync(ownerId, Arg.Any<CancellationToken>()).Returns(workshop);
        entries.GetByWorkshopAndVehicleIdAsync(workshop.Id, vehicleId, Arg.Any<CancellationToken>())
            .Returns(entry);
        repairs.GetDraftByIdAsync(repairId, vehicleId, workshop.Id, Arg.Any<CancellationToken>())
            .Returns((Repair?)null);

        DeleteWorkshopRepairCommandHandler handler = new(workshops, entries, repairs, photos);
        bool deleted = await handler.Handle(
            new DeleteWorkshopRepairCommand(ownerId, vehicleId, repairId),
            CancellationToken.None);

        Assert.False(deleted);
        await repairs.DidNotReceive().UpdateAsync(Arg.Any<Repair>(), Arg.Any<CancellationToken>());
        await photos.DidNotReceive().DeleteAsync(
            Arg.Any<string>(), Arg.Any<Guid>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task StoreInvoiceImageWithTheRepair()
    {
        Guid ownerId = Guid.NewGuid();
        Workshop workshop = Workshop.Create("Garage", "Street 1", "123", "garage@example.com", 0, 0, ownerId);
        Vehicle vehicle = Vehicle.Create(ownerId, "Ford", "Focus", "ABC123", null, 2020, 10000, VehicleType.Car);
        WorkshopVehicleEntry entry = WorkshopVehicleEntry.Create(workshop.Id, vehicle.Id);
        entry.Vehicle = vehicle;
        IWorkshopRepository workshops = Substitute.For<IWorkshopRepository>();
        IWorkshopVehicleEntryRepository entries = Substitute.For<IWorkshopVehicleEntryRepository>();
        IRepairRepository repairs = Substitute.For<IRepairRepository>();
        IPhotoStorageService photos = Substitute.For<IPhotoStorageService>();
        workshops.GetByOwnerUserIdAsync(ownerId, Arg.Any<CancellationToken>()).Returns(workshop);
        entries.GetByWorkshopAndVehicleIdAsync(workshop.Id, vehicle.Id, Arg.Any<CancellationToken>())
            .Returns(entry);
        photos.SaveAsync(Arg.Any<Stream>(), Arg.Any<string>(), vehicle.Id, Arg.Any<CancellationToken>())
            .Returns("https://files.example/invoice.jpg");

        CreateWorkshopRepairCommandHandler handler = new(workshops, entries, repairs, photos);
        using MemoryStream image = new([1, 2, 3]);
        WorkshopRepairCommandResponse? result = await handler.Handle(
            new CreateWorkshopRepairCommand(
                ownerId,
                vehicle.Id,
                "Oil change",
                DateTime.UtcNow,
                "Changed engine oil",
                12500,
                12500,
                null,
                image,
                "image/jpeg"),
            CancellationToken.None);

        Assert.NotNull(result);
        Assert.Equal(12500, result.Cost);
        Assert.Equal(12500, result.Mileage);
        Assert.Equal("https://files.example/invoice.jpg", result.InvoiceImageUrl);
        await repairs.Received(1).AddAsync(
            Arg.Is<Repair>(repair =>
                repair.WorkshopId == workshop.Id
                && repair.VehicleId == vehicle.Id
                && repair.Mileage == 12500
                && repair.Cost == 12500
                && repair.InvoiceImageUrl == "https://files.example/invoice.jpg"),
            Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task RejectRepairForVehicleNotEnteredAtTheSignedInWorkshop()
    {
        Guid ownerId = Guid.NewGuid();
        Guid vehicleId = Guid.NewGuid();
        Workshop workshop = Workshop.Create("Garage", "Street 1", "123", "garage@example.com", 0, 0, ownerId);
        IWorkshopRepository workshops = Substitute.For<IWorkshopRepository>();
        IWorkshopVehicleEntryRepository entries = Substitute.For<IWorkshopVehicleEntryRepository>();
        IRepairRepository repairs = Substitute.For<IRepairRepository>();
        IPhotoStorageService photos = Substitute.For<IPhotoStorageService>();
        workshops.GetByOwnerUserIdAsync(ownerId, Arg.Any<CancellationToken>()).Returns(workshop);
        entries.GetByWorkshopAndVehicleIdAsync(workshop.Id, vehicleId, Arg.Any<CancellationToken>())
            .Returns((WorkshopVehicleEntry?)null);

        CreateWorkshopRepairCommandHandler handler = new(workshops, entries, repairs, photos);
        WorkshopRepairCommandResponse? result = await handler.Handle(
            new CreateWorkshopRepairCommand(
                ownerId, vehicleId, "Inspection", DateTime.UtcNow, "Vehicle check", 0,
                0, null, null, null),
            CancellationToken.None);

        Assert.Null(result);
        await repairs.DidNotReceive().AddAsync(Arg.Any<Repair>(), Arg.Any<CancellationToken>());
        await photos.DidNotReceive().SaveAsync(
            Arg.Any<Stream>(), Arg.Any<string>(), Arg.Any<Guid>(), Arg.Any<CancellationToken>());
    }
}
