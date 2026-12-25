using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class basketinfo : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "HarvestBaskets",
                columns: table => new
                {
                    HarvestBasketId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    HarvestId = table.Column<int>(type: "int", nullable: false),
                    BasketId = table.Column<int>(type: "int", nullable: false),
                    WeightKg = table.Column<decimal>(type: "decimal(18,2)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_HarvestBaskets", x => x.HarvestBasketId);
                    table.ForeignKey(
                        name: "FK_HarvestBaskets_Baskets_BasketId",
                        column: x => x.BasketId,
                        principalTable: "Baskets",
                        principalColumn: "BasketId",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_HarvestBaskets_HarvestRecords_HarvestId",
                        column: x => x.HarvestId,
                        principalTable: "HarvestRecords",
                        principalColumn: "HarvestId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_HarvestBaskets_BasketId",
                table: "HarvestBaskets",
                column: "BasketId");

            migrationBuilder.CreateIndex(
                name: "IX_HarvestBaskets_HarvestId",
                table: "HarvestBaskets",
                column: "HarvestId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "HarvestBaskets");
        }
    }
}
