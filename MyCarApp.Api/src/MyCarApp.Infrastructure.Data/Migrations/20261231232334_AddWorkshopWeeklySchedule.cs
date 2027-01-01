using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MyCarApp.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddWorkshopWeeklySchedule : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "OpeningDays",
                table: "Workshops",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TimeZoneId",
                table: "Workshops",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "OpeningDays",
                table: "Workshops");

            migrationBuilder.DropColumn(
                name: "TimeZoneId",
                table: "Workshops");
        }
    }
}
