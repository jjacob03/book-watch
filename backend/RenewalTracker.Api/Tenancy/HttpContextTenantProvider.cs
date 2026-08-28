using RenewalTracker.Infrastructure.Tenancy;

namespace RenewalTracker.Api.Tenancy;

/// <summary>Reads the authenticated caller's tenant from the JWT's "tenant_id" claim.</summary>
public class HttpContextTenantProvider(IHttpContextAccessor httpContextAccessor) : ICurrentTenantProvider
{
    public Guid? TenantId
    {
        get
        {
            var claim = httpContextAccessor.HttpContext?.User.FindFirst(TenantClaims.TenantId)?.Value;
            return Guid.TryParse(claim, out var id) ? id : null;
        }
    }
}

public static class TenantClaims
{
    public const string TenantId = "tenant_id";
    public const string Role = "role";
}
