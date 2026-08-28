using RenewalTracker.Domain.Entities;
using RenewalTracker.Domain.Enums;

namespace RenewalTracker.Domain.BusinessLogic;

/// <summary>
/// Evaluates a client's policy list against a tenant's configured <see cref="CrossSellRule"/>
/// rows. Deliberately data-driven — no hardcoded "has auto, no home" logic here, so each
/// tenant can define their own gap rules.
/// </summary>
public static class CrossSellRuleEngine
{
    public static IReadOnlyList<string> FindGaps(IEnumerable<PolicyType> clientPolicyTypes, IEnumerable<CrossSellRule> tenantRules)
    {
        var owned = clientPolicyTypes.ToHashSet();
        return tenantRules
            .Where(rule => owned.Contains(rule.HasPolicyType) && !owned.Contains(rule.MissingPolicyType))
            .Select(rule => rule.Message)
            .Distinct()
            .ToList();
    }
}
