using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using RenewalTracker.Domain.Entities;
using RenewalTracker.Domain.Enums;
using RenewalTracker.Infrastructure.Data;
using RenewalTracker.Infrastructure.Identity;

namespace RenewalTracker.Api.Data;

/// <summary>
/// Seeds a single tenant with sample data matching reference/renewal-tracker-poc.jsx, so the
/// first milestone (login + all three dashboard views) works out of the box locally.
/// Dev-only — never runs against a database that already has a tenant.
/// </summary>
public static class DbInitializer
{
    public const string SeedAdminEmail = "admin@markin.test";
    public const string SeedAdminPassword = "Passw0rd!123";

    public static async Task SeedAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();

        await db.Database.MigrateAsync();

        if (await db.Tenants.AnyAsync())
        {
            return;
        }

        var tenant = new Tenant { Id = Guid.NewGuid(), Name = "Markin Insurance", CreatedAt = DateTime.UtcNow };
        db.Tenants.Add(tenant);

        db.CrossSellRules.AddRange(
            new CrossSellRule { TenantId = tenant.Id, HasPolicyType = PolicyType.Auto, MissingPolicyType = PolicyType.Home, Message = "No home policy on file" },
            new CrossSellRule { TenantId = tenant.Id, HasPolicyType = PolicyType.Home, MissingPolicyType = PolicyType.Auto, Message = "No auto policy on file" },
            new CrossSellRule { TenantId = tenant.Id, HasPolicyType = PolicyType.Auto, MissingPolicyType = PolicyType.Life, Message = "No life policy on file" },
            new CrossSellRule { TenantId = tenant.Id, HasPolicyType = PolicyType.Home, MissingPolicyType = PolicyType.Life, Message = "No life policy on file" });

        var clientsByName = new Dictionary<string, Client>();
        foreach (var seed in SeedClients)
        {
            var client = new Client
            {
                TenantId = tenant.Id,
                Name = seed.Name,
                LastContactDate = seed.LastContact,
                Policies = seed.PolicyTypes.Select(t => new Policy { Type = t, RenewalDate = seed.RenewalDate }).ToList()
            };
            db.Clients.Add(client);
            clientsByName[seed.Name] = client;
        }

        await db.SaveChangesAsync();

        // Apply the handful of non-default statuses from the reference mock data, now that
        // client/policy IDs exist. Uses the in-memory entities from the loop above rather than
        // re-querying db.Clients — that query would run through AppDbContext's tenant-scoping
        // filter, which resolves to "no tenant" outside an HTTP request and returns nothing.
        ApplySeedStatus(db, clientsByName["Daniel & Ruth Blum"], RenewalStatus.Contacted);
        ApplySeedStatus(db, clientsByName["Marion Whitfield"], RenewalStatus.Quoted);
        await db.SaveChangesAsync();

        var adminUser = new ApplicationUser
        {
            Id = Guid.NewGuid(),
            UserName = SeedAdminEmail,
            Email = SeedAdminEmail,
            EmailConfirmed = true,
            TenantId = tenant.Id,
            Role = UserRole.Admin
        };
        await userManager.CreateAsync(adminUser, SeedAdminPassword);
    }

    private static void ApplySeedStatus(AppDbContext db, Client client, RenewalStatus status)
    {
        foreach (var policy in client.Policies)
        {
            db.RenewalStatusLogs.Add(new RenewalStatusLog
            {
                PolicyId = policy.Id,
                Status = status,
                UpdatedAt = DateTime.UtcNow,
                UpdatedByUserId = Guid.Empty
            });
        }
    }

    // Npgsql requires DateTime values written to a "timestamp with time zone" column to be
    // Kind=Utc, so seed literals go through this helper rather than the bare DateTime ctor.
    private static DateTime Utc(int year, int month, int day) => new(year, month, day, 0, 0, 0, DateTimeKind.Utc);

    private static readonly (string Name, PolicyType[] PolicyTypes, DateTime RenewalDate, DateTime LastContact)[] SeedClients =
    [
        ("Robert Kaminski", [PolicyType.Auto], Utc(2026, 9, 5), Utc(2026, 6, 10)),
        ("Linda Ferraro", [PolicyType.Home, PolicyType.Auto], Utc(2026, 9, 12), Utc(2026, 8, 1)),
        ("James & Patricia Voss", [PolicyType.Home], Utc(2026, 9, 2), Utc(2026, 3, 15)),
        ("Marcus Chen", [PolicyType.Auto, PolicyType.Auto], Utc(2026, 10, 20), Utc(2026, 7, 22)),
        ("Sylvia Torres", [PolicyType.Life], Utc(2026, 11, 30), Utc(2026, 1, 5)),
        ("Daniel & Ruth Blum", [PolicyType.Home, PolicyType.Life], Utc(2026, 9, 8), Utc(2026, 8, 15)),
        ("Angela Fitzgerald", [PolicyType.Auto], Utc(2026, 9, 1), Utc(2025, 11, 2)),
        ("The Nguyen Family", [PolicyType.Home, PolicyType.Auto, PolicyType.Auto], Utc(2026, 12, 14), Utc(2026, 8, 20)),
        ("Peter Okafor", [PolicyType.Business], Utc(2026, 9, 18), Utc(2026, 5, 30)),
        ("Marion Whitfield", [PolicyType.Auto], Utc(2026, 9, 25), Utc(2026, 8, 25)),
        ("The Delacroix Household", [PolicyType.Home], Utc(2026, 10, 2), Utc(2026, 2, 11)),
        ("Howard Preiss", [PolicyType.Life, PolicyType.Auto], Utc(2026, 9, 30), Utc(2026, 8, 10))
    ];
}
