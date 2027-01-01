using Microsoft.EntityFrameworkCore;
using MyCarApp.Domain.Entities;
using MyCarApp.Infrastructure.Data.EntityConfigurations;
using VehicleDetailsEntity = MyCarApp.Domain.Entities.VehicleDetails;

namespace MyCarApp.Infrastructure.Data.Persistence;

public class MyCarAppDbContext : DbContext
{
    public DbSet<Vehicle> Vehicles { get; set; }
    public DbSet<VehicleDetailsEntity> VehicleDetails { get; set; }
    public DbSet<VehicleReminder> VehicleReminders { get; set; }
    public DbSet<Repair> Repairs { get; set; }
    public DbSet<RepairAppointment> RepairAppointments { get; set; }
    public DbSet<Workshop> Workshops { get; set; }
    public DbSet<Notification> Notifications { get; set; }
    public DbSet<Transfer> Transfers { get; set; }
    public DbSet<VehiclePhoto> VehiclePhotos { get; set; }
    public DbSet<User> Users { get; set; }
    public DbSet<RefreshToken> RefreshTokens { get; set; }
    public DbSet<PasswordResetToken> PasswordResetTokens { get; set; }
    public DbSet<EmailNotification> EmailNotifications { get; set; }
    public DbSet<WorkshopAvailableSlot> WorkshopAvailableSlots { get; set; }
    public DbSet<WorkshopWeeklySchedule> WorkshopWeeklySchedules { get; set; }
    public DbSet<WorkshopVehicleEntry> WorkshopVehicleEntries { get; set; }
    public DbSet<PartRequest> PartRequests { get; set; }
    public DbSet<PartsShop> PartsShops { get; set; }
    public DbSet<PartOffer> PartOffers { get; set; }
    public DbSet<PartsShopRequestDismissal> PartsShopRequestDismissals { get; set; }

    public MyCarAppDbContext(DbContextOptions<MyCarAppDbContext> options) : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfiguration(new VehicleConfiguration());
        modelBuilder.ApplyConfiguration(new VehicleDetailsConfiguration());
        modelBuilder.ApplyConfiguration(new VehicleReminderConfiguration());
        modelBuilder.ApplyConfiguration(new RepairConfiguration());
        modelBuilder.ApplyConfiguration(new RepairAppointmentConfiguration());
        modelBuilder.ApplyConfiguration(new WorkshopConfiguration());
        modelBuilder.ApplyConfiguration(new NotificationConfiguration());
        modelBuilder.ApplyConfiguration(new TransferConfiguration());
        modelBuilder.ApplyConfiguration(new VehiclePhotoConfiguration());
        modelBuilder.ApplyConfiguration(new UserConfiguration());
        modelBuilder.ApplyConfiguration(new RefreshTokenConfiguration());
        modelBuilder.ApplyConfiguration(new PasswordResetTokenConfiguration());
        modelBuilder.ApplyConfiguration(new EmailNotificationConfiguration());
        modelBuilder.ApplyConfiguration(new WorkshopAvailableSlotConfiguration());
        modelBuilder.ApplyConfiguration(new WorkshopWeeklyScheduleConfiguration());
        modelBuilder.ApplyConfiguration(new WorkshopVehicleEntryConfiguration());
        modelBuilder.ApplyConfiguration(new PartRequestConfiguration());
        modelBuilder.ApplyConfiguration(new PartsShopConfiguration());
        modelBuilder.ApplyConfiguration(new PartOfferConfiguration());
        modelBuilder.ApplyConfiguration(new PartsShopRequestDismissalConfiguration());
    }
}
