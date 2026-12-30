using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class AddTunnel : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Tunnel",
                table: "HarvestRecords",
                type: "character varying(150)",
                maxLength: 150,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "TunnelId",
                table: "HarvestRecords",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "Tunnels",
                columns: table => new
                {
                    TunnelId = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Name = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    Description = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Tunnels", x => x.TunnelId);
                });

            migrationBuilder.CreateIndex(
                name: "IX_HarvestRecords_TunnelId",
                table: "HarvestRecords",
                column: "TunnelId");

            migrationBuilder.CreateIndex(
                name: "IX_Tunnels_Name",
                table: "Tunnels",
                column: "Name",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_HarvestRecords_Tunnels_TunnelId",
                table: "HarvestRecords",
                column: "TunnelId",
                principalTable: "Tunnels",
                principalColumn: "TunnelId",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_HarvestRecords_Tunnels_TunnelId",
                table: "HarvestRecords");

            migrationBuilder.DropTable(
                name: "Tunnels");

            migrationBuilder.DropIndex(
                name: "IX_HarvestRecords_TunnelId",
                table: "HarvestRecords");

            migrationBuilder.DropColumn(
                name: "Tunnel",
                table: "HarvestRecords");

            migrationBuilder.DropColumn(
                name: "TunnelId",
                table: "HarvestRecords");
        }
    }
}
