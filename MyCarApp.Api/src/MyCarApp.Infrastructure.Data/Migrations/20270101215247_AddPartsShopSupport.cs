using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MyCarApp.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddPartsShopSupport : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "SupportedBrands",
                table: "PartsShops",
                type: "nvarchar(2000)",
                maxLength: 2000,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "SupportedCategories",
                table: "PartsShops",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<Guid>(
                name: "UserId",
                table: "PartsShops",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.AddColumn<string>(
                name: "Brand",
                table: "PartOffers",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.CreateTable(
                name: "PartsShopRequestDismissals",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    PartsShopId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    PartRequestId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CreatorUserId = table.Column<long>(type: "bigint", nullable: true),
                    CreationTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    LastModifierUserId = table.Column<long>(type: "bigint", nullable: true),
                    LastModificationTime = table.Column<DateTime>(type: "datetime2", nullable: true),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PartsShopRequestDismissals", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PartsShopRequestDismissals_PartRequests_PartRequestId",
                        column: x => x.PartRequestId,
                        principalTable: "PartRequests",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_PartsShopRequestDismissals_PartsShops_PartsShopId",
                        column: x => x.PartsShopId,
                        principalTable: "PartsShops",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_PartsShops_UserId",
                table: "PartsShops",
                column: "UserId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_PartsShopRequestDismissals_PartRequestId",
                table: "PartsShopRequestDismissals",
                column: "PartRequestId");

            migrationBuilder.CreateIndex(
                name: "IX_PartsShopRequestDismissals_PartsShopId_PartRequestId",
                table: "PartsShopRequestDismissals",
                columns: new[] { "PartsShopId", "PartRequestId" },
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_PartsShops_Users_UserId",
                table: "PartsShops",
                column: "UserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_PartsShops_Users_UserId",
                table: "PartsShops");

            migrationBuilder.DropTable(
                name: "PartsShopRequestDismissals");

            migrationBuilder.DropIndex(
                name: "IX_PartsShops_UserId",
                table: "PartsShops");

            migrationBuilder.DropColumn(
                name: "SupportedBrands",
                table: "PartsShops");

            migrationBuilder.DropColumn(
                name: "SupportedCategories",
                table: "PartsShops");

            migrationBuilder.DropColumn(
                name: "UserId",
                table: "PartsShops");

            migrationBuilder.DropColumn(
                name: "Brand",
                table: "PartOffers");
        }
    }
}
