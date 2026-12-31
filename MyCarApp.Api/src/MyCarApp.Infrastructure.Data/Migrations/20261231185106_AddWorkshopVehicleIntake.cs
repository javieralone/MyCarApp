using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MyCarApp.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddWorkshopVehicleIntake : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "OwnerUserId",
                table: "Workshops",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "InvoiceImageUrl",
                table: "Repairs",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.CreateTable(
                name: "WorkshopVehicleEntries",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    WorkshopId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    VehicleId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    EnteredAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatorUserId = table.Column<long>(type: "bigint", nullable: true),
                    CreationTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    LastModifierUserId = table.Column<long>(type: "bigint", nullable: true),
                    LastModificationTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_WorkshopVehicleEntries", x => x.Id);
                    table.ForeignKey(
                        name: "FK_WorkshopVehicleEntries_Vehicles_VehicleId",
                        column: x => x.VehicleId,
                        principalTable: "Vehicles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_WorkshopVehicleEntries_Workshops_WorkshopId",
                        column: x => x.WorkshopId,
                        principalTable: "Workshops",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Workshops_OwnerUserId",
                table: "Workshops",
                column: "OwnerUserId",
                unique: true,
                filter: "[OwnerUserId] IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_WorkshopVehicleEntries_VehicleId",
                table: "WorkshopVehicleEntries",
                column: "VehicleId");

            migrationBuilder.CreateIndex(
                name: "IX_WorkshopVehicleEntries_WorkshopId_VehicleId",
                table: "WorkshopVehicleEntries",
                columns: new[] { "WorkshopId", "VehicleId" },
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Workshops_Users_OwnerUserId",
                table: "Workshops",
                column: "OwnerUserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Workshops_Users_OwnerUserId",
                table: "Workshops");

            migrationBuilder.DropTable(
                name: "WorkshopVehicleEntries");

            migrationBuilder.DropIndex(
                name: "IX_Workshops_OwnerUserId",
                table: "Workshops");

            migrationBuilder.DropColumn(
                name: "OwnerUserId",
                table: "Workshops");

            migrationBuilder.DropColumn(
                name: "InvoiceImageUrl",
                table: "Repairs");
        }
    }
}
