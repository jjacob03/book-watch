using RenewalTracker.Domain.Enums;

namespace RenewalTracker.Api.Clients;

public record RenewalRowDto(
    Guid ClientId,
    string ClientName,
    Guid PolicyId,
    PolicyType PolicyType,
    IReadOnlyList<PolicyType> AllClientPolicyTypes,
    DateTime RenewalDate,
    int DaysUntilRenewal,
    UrgencyBucket Urgency,
    RenewalStatus Status);

public record CrossSellRowDto(
    Guid ClientId,
    string ClientName,
    IReadOnlyList<PolicyType> PolicyTypes,
    IReadOnlyList<string> Gaps);

public record StaleRowDto(
    Guid ClientId,
    string ClientName,
    IReadOnlyList<PolicyType> PolicyTypes,
    DateTime LastContactDate,
    int DaysSinceContact);

public record DashboardStatsDto(int DueSoonCount, int CrossSellGapCount, int StaleCount);
