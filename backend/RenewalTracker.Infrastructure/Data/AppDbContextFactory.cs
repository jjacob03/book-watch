using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using RenewalTracker.Infrastructure.Tenancy;

namespace RenewalTracker.Infrastructure.Data;

/// <summary>Lets `dotnet ef migrations` construct AppDbContext without spinning up the full API host.</summary>
public class AppDbContextFactory : IDesignTimeDbContextFactory<AppDbContext>
{
    public AppDbContext CreateDbContext(string[] args)
    {
        var optionsBuilder = new DbContextOptionsBuilder<AppDbContext>();
        optionsBuilder.UseNpgsql("Host=localhost;Port=5433;Database=book_watch;Username=postgres;Password=postgres");
        return new AppDbContext(optionsBuilder.Options, new NullTenantProvider());
    }
}
