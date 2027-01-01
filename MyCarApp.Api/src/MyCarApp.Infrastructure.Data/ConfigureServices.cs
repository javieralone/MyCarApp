using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using MyCarApp.Domain.Interfaces;
using MyCarApp.Infrastructure.Data.DapperConfiguration;
using MyCarApp.Infrastructure.Data.Repositories;
using MyCarApp.Infrastructure.Data.Services;

namespace MyCarApp.Infrastructure.Data;

public static class ConfigureServices
{
    public static void AddRepositories(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddScoped<IApplicationDapperConnection, ApplicationDapperConnection>();
        services.AddScoped<IVehicleRepository, VehicleRepository>();
        services.AddScoped<IVehicleDetailsRepository, VehicleDetailsRepository>();
        services.AddScoped<IVehicleRemindersRepository, VehicleRemindersRepository>();
        services.AddScoped<IRepairRepository, RepairRepository>();
        services.AddScoped<IRepairAppointmentRepository, RepairAppointmentRepository>();
        services.AddScoped<IPartRequestRepository, PartRequestRepository>();
        services.AddScoped<IPartsShopRepository, PartsShopRepository>();
        services.AddScoped<IWorkshopRepository, WorkshopRepository>();
        services.AddScoped<IWorkshopWeeklyScheduleRepository, WorkshopWeeklyScheduleRepository>();
        services.AddScoped<IWorkshopVehicleEntryRepository, WorkshopVehicleEntryRepository>();
        services.AddScoped<INotificationRepository, NotificationRepository>();
        services.AddScoped<ITransferRepository, TransferRepository>();
        services.AddScoped<IVehiclePhotoRepository, VehiclePhotoRepository>();
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IRefreshTokenRepository, RefreshTokenRepository>();
        services.AddScoped<IPasswordResetTokenRepository, PasswordResetTokenRepository>();
        services.AddScoped<IEmailNotificationRepository, EmailNotificationRepository>();
        string photoProvider = configuration["PhotoStorage:Provider"] ?? "Local";
        if (photoProvider == "AzureBlob")
            services.AddScoped<IPhotoStorageService, AzureBlobPhotoStorageService>();
        else
            services.AddScoped<IPhotoStorageService, LocalPhotoStorageService>();
    }
}
