using backend.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace backend.Data;

public static class DbInitializer
{
    public static async Task InitializeAsync(AppDbContext context)
    {
        await context.Database.EnsureCreatedAsync();

        // Ensure new Basket tables/columns exist if JordanHarvestDb was created before Basket support
        await context.Database.ExecuteSqlRawAsync(@"
IF OBJECT_ID(N'dbo.Baskets', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Baskets (
        BasketId INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        Name NVARCHAR(100) NOT NULL,
        Description NVARCHAR(500) NULL
    );
    CREATE UNIQUE INDEX IX_Baskets_Name ON dbo.Baskets (Name);
END;

IF COL_LENGTH(N'dbo.HarvestRecords', N'BasketId') IS NULL
BEGIN
    ALTER TABLE dbo.HarvestRecords ADD BasketId INT NULL;
    ALTER TABLE dbo.HarvestRecords
        ADD CONSTRAINT FK_HarvestRecords_Baskets_BasketId
        FOREIGN KEY (BasketId) REFERENCES dbo.Baskets (BasketId);
END;

IF COL_LENGTH(N'dbo.HarvestRecords', N'Tunnel') IS NULL
BEGIN
    ALTER TABLE dbo.HarvestRecords ADD Tunnel NVARCHAR(150) NULL;
END;

IF OBJECT_ID(N'dbo.Tunnels', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Tunnels (
        TunnelId INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        Name NVARCHAR(150) NOT NULL,
        Description NVARCHAR(500) NULL
    );
    CREATE UNIQUE INDEX IX_Tunnels_Name ON dbo.Tunnels (Name);
END;

IF COL_LENGTH(N'dbo.HarvestRecords', N'TunnelId') IS NULL
BEGIN
    ALTER TABLE dbo.HarvestRecords ADD TunnelId INT NULL;
    ALTER TABLE dbo.HarvestRecords
        ADD CONSTRAINT FK_HarvestRecords_Tunnels_TunnelId
        FOREIGN KEY (TunnelId) REFERENCES dbo.Tunnels (TunnelId);
END;

IF OBJECT_ID(N'dbo.HarvestBaskets', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.HarvestBaskets (
        HarvestBasketId INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        HarvestId INT NOT NULL,
        BasketId INT NOT NULL,
        WeightKg DECIMAL(18,2) NOT NULL,
        CONSTRAINT FK_HarvestBaskets_HarvestRecords_HarvestId
            FOREIGN KEY (HarvestId) REFERENCES dbo.HarvestRecords (HarvestId) ON DELETE CASCADE,
        CONSTRAINT FK_HarvestBaskets_Baskets_BasketId
            FOREIGN KEY (BasketId) REFERENCES dbo.Baskets (BasketId)
    );
END;

IF OBJECT_ID(N'dbo.RolePermissions', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.RolePermissions (
        RoleId INT NOT NULL,
        PermissionName NVARCHAR(100) NOT NULL,
        CONSTRAINT PK_RolePermissions PRIMARY KEY (RoleId, PermissionName),
        CONSTRAINT FK_RolePermissions_Roles_RoleId FOREIGN KEY (RoleId) REFERENCES dbo.Roles (RoleId) ON DELETE CASCADE
    );
END;
");

        if (!await context.Roles.AnyAsync())
        {
            var roles = new List<Role>
            {
                new() { RoleName = "System Administrator", Description = "Manage users, groups, system settings, and permissions." },
                new() { RoleName = "Harvest Registrar", Description = "Register daily harvested quantities for a group." },
                new() { RoleName = "Processing Registrar", Description = "Record cleaning and sorting results for a harvest record." },
                new() { RoleName = "Supervisor", Description = "Review harvest and processing records and follow up on exceptions." },
                new() { RoleName = "Management", Description = "View dashboards, production summaries, and group performance reports." }
            };
            await context.Roles.AddRangeAsync(roles);
            await context.SaveChangesAsync();
        }

        if (!await context.RolePermissions.AnyAsync())
        {
            var defaults = new Dictionary<string, string[]>
            {
                ["Dashboard & production reports"] = ["System Administrator", "Harvest Registrar", "Supervisor", "Management"],
                ["View groups and baskets"] = ["System Administrator", "Harvest Registrar", "Processing Registrar", "Supervisor", "Management"],
                ["Manage groups"] = ["System Administrator"],
                ["Manage baskets"] = ["System Administrator", "Harvest Registrar", "Processing Registrar", "Supervisor", "Management"],
                ["Register harvest"] = ["System Administrator", "Harvest Registrar"],
                ["View harvest history"] = ["System Administrator", "Harvest Registrar", "Processing Registrar", "Supervisor", "Management"],
                ["Pending processing"] = ["System Administrator", "Harvest Registrar", "Processing Registrar", "Supervisor", "Management"],
                ["Register cleaning"] = ["System Administrator", "Processing Registrar"],
                ["View processing history"] = ["System Administrator", "Harvest Registrar", "Processing Registrar", "Supervisor", "Management"],
                ["Rejection and disposal"] = ["System Administrator", "Processing Registrar", "Supervisor"],
                ["Users and role assignment"] = ["System Administrator"],
                ["Audit logs"] = ["System Administrator", "Supervisor"]
            };
            var seeded = await context.Roles.ToListAsync();
            await context.RolePermissions.AddRangeAsync(defaults.SelectMany(pair => seeded
                .Where(role => pair.Value.Contains(role.RoleName))
                .Select(role => new RolePermission { RoleId = role.RoleId, PermissionName = pair.Key })));
            await context.SaveChangesAsync();
        }

        if (!await context.Groups.AnyAsync())
        {
            var groups = Enumerable.Range(1, 6).Select(i => new AgriculturalGroup
            {
                GroupName = $"Agricultural Group {i}",
                Description = $"Initial agricultural herb harvesting group {i}",
                IsActive = true
            }).ToList();

            await context.Groups.AddRangeAsync(groups);
            await context.SaveChangesAsync();
        }

        if (!await context.Users.AnyAsync())
        {
            var passwordHasher = new PasswordHasher<User>();
            var adminUser = new User
            {
                Username = "admin",
                FullName = "System Administrator",
                IsActive = true
            };
            adminUser.PasswordHash = passwordHasher.HashPassword(adminUser, "Admin@123");

            await context.Users.AddAsync(adminUser);
            await context.SaveChangesAsync();

            var adminRole = await context.Roles.FirstOrDefaultAsync(r => r.RoleName == "System Administrator");
            if (adminRole is not null)
            {
                await context.UserRoles.AddAsync(new UserRole
                {
                    UserId = adminUser.UserId,
                    RoleId = adminRole.RoleId
                });
                await context.SaveChangesAsync();
            }
        }
    }
}
