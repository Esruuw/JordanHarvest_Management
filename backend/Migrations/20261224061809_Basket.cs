using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class Basket : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "BasketId",
                table: "HarvestRecords",
                type: "int",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "Baskets",
                columns: table => new
                {
                    BasketId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Baskets", x => x.BasketId);
                });

            migrationBuilder.CreateIndex(
                name: "IX_HarvestRecords_BasketId",
                table: "HarvestRecords",
                column: "BasketId");

            migrationBuilder.CreateIndex(
                name: "IX_Baskets_Name",
                table: "Baskets",
                column: "Name",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_HarvestRecords_Baskets_BasketId",
                table: "HarvestRecords",
                column: "BasketId",
                principalTable: "Baskets",
                principalColumn: "BasketId",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_HarvestRecords_Baskets_BasketId",
                table: "HarvestRecords");

            migrationBuilder.DropTable(
                name: "Baskets");

            migrationBuilder.DropIndex(
                name: "IX_HarvestRecords_BasketId",
                table: "HarvestRecords");

            migrationBuilder.DropColumn(
                name: "BasketId",
                table: "HarvestRecords");
        }
    }
}
