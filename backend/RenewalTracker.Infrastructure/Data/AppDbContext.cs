using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using RenewalTracker.Domain.Entities;
using RenewalTracker.Infrastructure.Identity;
using RenewalTracker.Infrastructure.Tenancy;

namespace RenewalTracker.Infrastructure.Data;

/// <summary>
/// Every tenant-owned DbSet gets a global query filter tied to <see cref="ICurrentTenantProvider"/>,
/// so a scoped query is the default and forgetting a `.Where(x => x.TenantId == ...)` in a
/// controller can't leak data across tenants. This is the "enforced centrally" mechanism
/// PROJECT_SPEC.md calls for.
/// </summary>
public class AppDbContext(DbContextOptions<AppDbContext> options, ICurrentTenantProvider tenantProvider)
    : IdentityDbContext<ApplicationUser, IdentityRole<Guid>, Guid>(options)
{
    public DbSet<Tenant> Tenants => Set<Tenant>();
    public DbSet<Client> Clients => Set<Client>();
    public DbSet<Policy> Policies => Set<Policy>();
    public DbSet<RenewalStatusLog> RenewalStatusLogs => Set<RenewalStatusLog>();
    public DbSet<CrossSellRule> CrossSellRules => Set<CrossSellRule>();
    public DbSet<ImportColumnMapping> ImportColumnMappings => Set<ImportColumnMapping>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<Tenant>(e =>
        {
            e.Property(t => t.Name).IsRequired().HasMaxLength(200);
        });

        builder.Entity<Client>(e =>
        {
            e.Property(c => c.Name).IsRequired().HasMaxLength(200);
            e.HasOne(c => c.Tenant).WithMany(t => t.Clients).HasForeignKey(c => c.TenantId);
            e.HasQueryFilter(c => c.TenantId == tenantProvider.TenantId);
        });

        builder.Entity<Policy>(e =>
        {
            e.HasOne(p => p.Client).WithMany(c => c.Policies).HasForeignKey(p => p.ClientId);
            e.HasQueryFilter(p => p.Client!.TenantId == tenantProvider.TenantId);
        });

        builder.Entity<RenewalStatusLog>(e =>
        {
            e.HasOne(l => l.Policy).WithMany(p => p.StatusLogs).HasForeignKey(l => l.PolicyId);
            e.HasQueryFilter(l => l.Policy!.Client!.TenantId == tenantProvider.TenantId);
        });

        builder.Entity<CrossSellRule>(e =>
        {
            e.Property(r => r.Message).IsRequired().HasMaxLength(500);
            e.HasOne(r => r.Tenant).WithMany(t => t.CrossSellRules).HasForeignKey(r => r.TenantId);
            e.HasQueryFilter(r => r.TenantId == tenantProvider.TenantId);
        });

        builder.Entity<ImportColumnMapping>(e =>
        {
            e.Property(m => m.SourceColumnName).IsRequired().HasMaxLength(200);
            e.Property(m => m.TargetField).IsRequired().HasMaxLength(100);
            e.HasOne(m => m.Tenant).WithMany(t => t.ImportColumnMappings).HasForeignKey(m => m.TenantId);
            e.HasQueryFilter(m => m.TenantId == tenantProvider.TenantId);
            e.HasIndex(m => new { m.TenantId, m.SourceColumnName }).IsUnique();
        });

        builder.Entity<ApplicationUser>(e =>
        {
            e.HasIndex(u => u.TenantId);
        });
    }
}
