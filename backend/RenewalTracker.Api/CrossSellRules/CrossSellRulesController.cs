using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RenewalTracker.Api.Common;
using RenewalTracker.Domain.Entities;
using RenewalTracker.Domain.Enums;
using RenewalTracker.Infrastructure.Data;

namespace RenewalTracker.Api.CrossSellRules;

public record CrossSellRuleDto(Guid Id, PolicyType HasPolicyType, PolicyType MissingPolicyType, string Message);
public record CreateCrossSellRuleRequest(PolicyType HasPolicyType, PolicyType MissingPolicyType, string Message);

[Route("api/cross-sell-rules")]
public class CrossSellRulesController(AppDbContext db) : ApiControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<CrossSellRuleDto>>> Get()
    {
        var rules = await db.CrossSellRules
            .AsNoTracking()
            .Select(r => new CrossSellRuleDto(r.Id, r.HasPolicyType, r.MissingPolicyType, r.Message))
            .ToListAsync();
        return Ok(rules);
    }

    [HttpPost]
    public async Task<ActionResult<CrossSellRuleDto>> Create(CreateCrossSellRuleRequest request)
    {
        if (!IsAdmin)
        {
            return Forbid();
        }

        var rule = new CrossSellRule
        {
            TenantId = CurrentTenantId,
            HasPolicyType = request.HasPolicyType,
            MissingPolicyType = request.MissingPolicyType,
            Message = request.Message
        };

        db.CrossSellRules.Add(rule);
        await db.SaveChangesAsync();

        return Ok(new CrossSellRuleDto(rule.Id, rule.HasPolicyType, rule.MissingPolicyType, rule.Message));
    }
}
