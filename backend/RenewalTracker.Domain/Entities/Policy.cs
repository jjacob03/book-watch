using RenewalTracker.Domain.Enums;

namespace RenewalTracker.Domain.Entities;

public class Policy
{
    public Guid Id { get; set; }
    public Guid ClientId { get; set; }
    public PolicyType Type { get; set; }
    public DateTime RenewalDate { get; set; }

    public Client? Client { get; set; }
    public List<RenewalStatusLog> StatusLogs { get; set; } = [];

    /// <summary>Most recent status for this policy, or <see cref="RenewalStatus.None"/> if never touched.</summary>
    public RenewalStatus CurrentStatus =>
        StatusLogs.Count == 0
            ? RenewalStatus.None
            : StatusLogs.OrderByDescending(l => l.UpdatedAt).First().Status;
}
