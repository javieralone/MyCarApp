using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MyCarApp.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddWorkshopSearchFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<TimeSpan>(
                name: "ClosingTime",
                table: "Workshops",
                type: "time",
                nullable: true);

            migrationBuilder.AddColumn<TimeSpan>(
                name: "OpeningTime",
                table: "Workshops",
                type: "time",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SupportedBrands",
                table: "Workshops",
                type: "nvarchar(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SupportedServices",
                table: "Workshops",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ClosingTime",
                table: "Workshops");

            migrationBuilder.DropColumn(
                name: "OpeningTime",
                table: "Workshops");

            migrationBuilder.DropColumn(
                name: "SupportedBrands",
                table: "Workshops");

            migrationBuilder.DropColumn(
                name: "SupportedServices",
                table: "Workshops");
        }
    }
}
