using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RenewalTracker.Api.Common;
using RenewalTracker.Domain.Entities;
using RenewalTracker.Domain.Enums;
using RenewalTracker.Infrastructure.Data;

namespace RenewalTracker.Api.Policies;

public record UpdatePolicyStatusRequest(RenewalStatus Status);

[Route("api/policies")]
public class PoliciesController(AppDbContext db) : ApiControllerBase
{
    [HttpPatch("{id:guid}/status")]
    public async Task<IActionResult> UpdateStatus(Guid id, UpdatePolicyStatusRequest request)
    {
        // Query filter (via Policy -> Client -> TenantId) ensures this 404s for another tenant's policy.
        var policy = await db.Policies.FirstOrDefaultAsync(p => p.Id == id);
        if (policy is null)
        {
            return NotFound();
        }

        db.RenewalStatusLogs.Add(new RenewalStatusLog
        {
            PolicyId = policy.Id,
            Status = request.Status,
            UpdatedAt = DateTime.UtcNow,
            UpdatedByUserId = CurrentUserId
        });

        await db.SaveChangesAsync();
        return NoContent();
    }
}
