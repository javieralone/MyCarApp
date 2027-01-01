using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MyCarApp.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddWorkshopRepairDraftsAndStatus : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_WorkshopVehicleEntries_WorkshopId_VehicleId",
                table: "WorkshopVehicleEntries");

            migrationBuilder.AddColumn<bool>(
                name: "IsDraft",
                table: "Repairs",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.Sql(
                "UPDATE [WorkshopVehicleEntries] SET [Status] = 'CheckedIn' WHERE [Status] = 'Entered';");

            migrationBuilder.CreateIndex(
                name: "IX_WorkshopVehicleEntries_WorkshopId_VehicleId",
                table: "WorkshopVehicleEntries",
                columns: new[] { "WorkshopId", "VehicleId" },
                unique: true,
                filter: "[IsDeleted] = 0");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                "UPDATE [WorkshopVehicleEntries] SET [Status] = 'Entered' WHERE [Status] IN ('CheckedIn', 'InRepair', 'ReadyForPickup', 'PickedUp');");

            migrationBuilder.DropIndex(
                name: "IX_WorkshopVehicleEntries_WorkshopId_VehicleId",
                table: "WorkshopVehicleEntries");

            migrationBuilder.DropColumn(
                name: "IsDraft",
                table: "Repairs");

            migrationBuilder.CreateIndex(
                name: "IX_WorkshopVehicleEntries_WorkshopId_VehicleId",
                table: "WorkshopVehicleEntries",
                columns: new[] { "WorkshopId", "VehicleId" },
                unique: true);
        }
    }
}
