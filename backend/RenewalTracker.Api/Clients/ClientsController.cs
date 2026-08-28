using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RenewalTracker.Api.Common;
using RenewalTracker.Domain.BusinessLogic;
using RenewalTracker.Domain.Entities;
using RenewalTracker.Infrastructure.Data;

namespace RenewalTracker.Api.Clients;

[Route("api/clients")]
public class ClientsController(AppDbContext db) : ApiControllerBase
{
    [HttpGet]
    public async Task<ActionResult> Get([FromQuery] string view = "renewals")
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);

        // Query filter on AppDbContext already scopes this to CurrentTenantId.
        var clients = await db.Clients
            .Include(c => c.Policies)
            .ThenInclude(p => p.StatusLogs)
            .AsNoTracking()
            .ToListAsync();

        return view switch
        {
            "renewals" => Ok(BuildRenewals(clients, today)),
            "crosssell" => Ok(await BuildCrossSellAsync(clients)),
            "stale" => Ok(BuildStale(clients, today)),
            _ => BadRequest(new { message = "view must be one of: renewals, crosssell, stale" })
        };
    }

    private static List<RenewalRowDto> BuildRenewals(List<Client> clients, DateOnly today)
    {
        const int lookaheadDays = UrgencyCalculator.UpcomingThresholdDays;

        return clients
            .SelectMany(c => c.Policies.Select(p => (Client: c, Policy: p)))
            .Select(x =>
            {
                var urgency = UrgencyCalculator.Calculate(DateOnly.FromDateTime(x.Policy.RenewalDate), today);
                return new RenewalRowDto(
                    x.Client.Id,
                    x.Client.Name,
                    x.Policy.Id,
                    x.Policy.Type,
                    x.Client.Policies.Select(p => p.Type).ToList(),
                    x.Policy.RenewalDate,
                    urgency.DaysUntilRenewal,
                    urgency.Bucket,
                    x.Policy.CurrentStatus);
            })
            .Where(r => r.DaysUntilRenewal <= lookaheadDays)
            .OrderBy(r => r.DaysUntilRenewal)
            .ToList();
    }

    private async Task<List<CrossSellRowDto>> BuildCrossSellAsync(List<Client> clients)
    {
        var rules = await db.CrossSellRules.AsNoTracking().ToListAsync();

        return clients
            .Select(c => new CrossSellRowDto(
                c.Id,
                c.Name,
                c.Policies.Select(p => p.Type).ToList(),
                CrossSellRuleEngine.FindGaps(c.Policies.Select(p => p.Type), rules)))
            .Where(r => r.Gaps.Count > 0)
            .ToList();
    }

    private static List<StaleRowDto> BuildStale(List<Client> clients, DateOnly today)
    {
        return clients
            .Select(c => new StaleRowDto(
                c.Id,
                c.Name,
                c.Policies.Select(p => p.Type).ToList(),
                c.LastContactDate,
                StaleClientDetector.DaysSinceContact(DateOnly.FromDateTime(c.LastContactDate), today)))
            .Where(r => StaleClientDetector.IsStale(DateOnly.FromDateTime(r.LastContactDate), today))
            .OrderByDescending(r => r.DaysSinceContact)
            .ToList();
    }
}
