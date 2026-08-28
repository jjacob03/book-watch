using Microsoft.AspNetCore.Identity;
using RenewalTracker.Domain.Enums;

namespace RenewalTracker.Infrastructure.Identity;

/// <summary>
/// ASP.NET Core Identity user, extended with the tenant scoping and role that every
/// user in this multi-tenant product needs. Lives in Infrastructure (not Domain)
/// because IdentityUser is a framework dependency.
/// </summary>
public class ApplicationUser : IdentityUser<Guid>
{
    public Guid TenantId { get; set; }
    public UserRole Role { get; set; }
}
