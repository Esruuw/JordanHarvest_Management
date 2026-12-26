using backend.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace backend.Data;

public static class DbInitializer
{
    public static async Task InitializeAsync(AppDbContext context, IConfiguration configuration)
    {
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
            // The initial admin password must come from configuration
            // (Seed__AdminPassword on Render). There is deliberately no
            // hard-coded fallback, and a blank value fails startup instead
            // of leaving a fresh database with no usable admin account.
            var adminPassword = configuration["Seed:AdminPassword"];
            if (string.IsNullOrWhiteSpace(adminPassword))
            {
                throw new InvalidOperationException(
                    "Seed:AdminPassword is not set. Set the Seed__AdminPassword environment variable " +
                    "before the first start against a fresh database so the admin user can be seeded.");
            }
            adminUser.PasswordHash = passwordHasher.HashPassword(adminUser, adminPassword);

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
