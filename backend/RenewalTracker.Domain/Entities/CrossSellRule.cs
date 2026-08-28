using RenewalTracker.Domain.Enums;

namespace RenewalTracker.Domain.Entities;

/// <summary>
/// A tenant-configured cross-sell gap rule, e.g. "has Auto, missing Home" → message.
/// Rules are data so each tenant can define their own without a code change.
/// </summary>
public class CrossSellRule
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    public PolicyType HasPolicyType { get; set; }
    public PolicyType MissingPolicyType { get; set; }
    public string Message { get; set; } = string.Empty;

    public Tenant? Tenant { get; set; }
}
