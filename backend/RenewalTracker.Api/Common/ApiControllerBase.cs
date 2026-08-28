using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RenewalTracker.Api.Tenancy;

namespace RenewalTracker.Api.Common;

/// <summary>
/// Base for every controller except auth. <see cref="Infrastructure.Data.AppDbContext"/> already
/// scopes reads to the caller's tenant via a global query filter; controllers only need these
/// helpers when *writing* a new row (setting TenantId/UserId) or checking role for an Admin-only action.
/// </summary>
[ApiController]
[Authorize]
public abstract class ApiControllerBase : ControllerBase
{
    protected Guid CurrentTenantId =>
        Guid.Parse(User.FindFirst(TenantClaims.TenantId)!.Value);

    protected Guid CurrentUserId =>
        Guid.Parse(User.FindFirst("sub")!.Value);

    protected bool IsAdmin =>
        User.FindFirst(TenantClaims.Role)?.Value == "Admin";
}
