using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<AgriculturalGroup> Groups => Set<AgriculturalGroup>();
    public DbSet<Basket> Baskets => Set<Basket>();
    public DbSet<Tunnel> Tunnels => Set<Tunnel>();
    public DbSet<Member> Members => Set<Member>();
    public DbSet<User> Users => Set<User>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<UserRole> UserRoles => Set<UserRole>();
    public DbSet<RolePermission> RolePermissions => Set<RolePermission>();
    public DbSet<HarvestRecord> HarvestRecords => Set<HarvestRecord>();
    public DbSet<HarvestBasket> HarvestBaskets => Set<HarvestBasket>();
    public DbSet<ProcessingRecord> ProcessingRecords => Set<ProcessingRecord>();
    public DbSet<RejectionRecord> RejectionRecords => Set<RejectionRecord>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<AgriculturalGroup>(entity =>
        {
            entity.ToTable("Groups");
            entity.HasIndex(g => g.GroupName).IsUnique();
        });

        modelBuilder.Entity<Basket>(entity =>
        {
            entity.ToTable("Baskets");
            entity.HasIndex(b => b.Name).IsUnique();
        });

        modelBuilder.Entity<Tunnel>(entity =>
        {
            entity.ToTable("Tunnels");
            entity.HasIndex(t => t.Name).IsUnique();
        });

        modelBuilder.Entity<Member>(entity =>
        {
            entity.ToTable("Members");
            entity.HasOne(m => m.Group)
                .WithMany(g => g.Members)
                .HasForeignKey(m => m.GroupId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<User>(entity =>
        {
            entity.ToTable("Users");
            entity.HasIndex(u => u.Username).IsUnique();
        });

        modelBuilder.Entity<Role>(entity =>
        {
            entity.ToTable("Roles");
            entity.HasIndex(r => r.RoleName).IsUnique();
        });

        modelBuilder.Entity<RolePermission>(entity =>
        {
            entity.ToTable("RolePermissions");
            entity.HasKey(p => new { p.RoleId, p.PermissionName });
            entity.HasOne(p => p.Role).WithMany(r => r.Permissions).HasForeignKey(p => p.RoleId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<UserRole>(entity =>
        {
            entity.ToTable("UserRoles");
            entity.HasKey(ur => new { ur.UserId, ur.RoleId });

            entity.HasOne(ur => ur.User)
                .WithMany(u => u.UserRoles)
                .HasForeignKey(ur => ur.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(ur => ur.Role)
                .WithMany(r => r.UserRoles)
                .HasForeignKey(ur => ur.RoleId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<HarvestRecord>(entity =>
        {
            entity.ToTable("HarvestRecords");
            entity.HasIndex(h => h.ReferenceCode).IsUnique();

            entity.HasOne(h => h.Group)
                .WithMany(g => g.HarvestRecords)
                .HasForeignKey(h => h.GroupId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(h => h.Basket)
                .WithMany(b => b.HarvestRecords)
                .HasForeignKey(h => h.BasketId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(h => h.TunnelNavigation)
                .WithMany(t => t.HarvestRecords)
                .HasForeignKey(h => h.TunnelId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(h => h.Registrar)
                .WithMany(u => u.RecordedHarvests)
                .HasForeignKey(h => h.RecordedBy)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<HarvestBasket>(entity =>
        {
            entity.ToTable("HarvestBaskets");

            entity.HasOne(hb => hb.HarvestRecord)
                .WithMany(h => h.HarvestBaskets)
                .HasForeignKey(hb => hb.HarvestId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(hb => hb.Basket)
                .WithMany(b => b.HarvestBaskets)
                .HasForeignKey(hb => hb.BasketId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<ProcessingRecord>(entity =>
        {
            entity.ToTable("ProcessingRecords");

            entity.HasOne(p => p.HarvestRecord)
                .WithMany(h => h.ProcessingRecords)
                .HasForeignKey(p => p.HarvestId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(p => p.Registrar)
                .WithMany(u => u.RecordedProcessings)
                .HasForeignKey(p => p.RecordedBy)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<RejectionRecord>(entity =>
        {
            entity.ToTable("RejectionRecords");

            entity.HasOne(r => r.ProcessingRecord)
                .WithMany(p => p.RejectionRecords)
                .HasForeignKey(r => r.ProcessingId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<AuditLog>(entity =>
        {
            entity.ToTable("AuditLogs");

            entity.HasOne(a => a.User)
                .WithMany(u => u.AuditLogs)
                .HasForeignKey(a => a.UserId)
                .OnDelete(DeleteBehavior.SetNull);
        });
    }
}
