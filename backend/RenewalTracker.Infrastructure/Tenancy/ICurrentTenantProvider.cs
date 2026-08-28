namespace RenewalTracker.Infrastructure.Tenancy;

/// <summary>
/// Resolves the authenticated caller's tenant so <see cref="Data.AppDbContext"/> can apply
/// a global query filter centrally, instead of every handler having to filter by TenantId
/// itself. Implemented in the Api layer from the JWT's tenant claim; see
/// RenewalTracker.Api/Tenancy/HttpContextTenantProvider.cs.
/// </summary>
public interface ICurrentTenantProvider
{
    /// <summary>Null when there is no authenticated tenant (e.g. during login, or design-time migrations).</summary>
    Guid? TenantId { get; }
}
