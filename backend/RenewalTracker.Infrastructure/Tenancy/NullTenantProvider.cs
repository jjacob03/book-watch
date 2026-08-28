namespace RenewalTracker.Infrastructure.Tenancy;

/// <summary>No tenant in scope — used at design time (EF migrations) and for unauthenticated requests like login.</summary>
public class NullTenantProvider : ICurrentTenantProvider
{
    public Guid? TenantId => null;
}
