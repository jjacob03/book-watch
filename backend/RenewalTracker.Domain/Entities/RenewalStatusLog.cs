using RenewalTracker.Domain.Enums;

namespace RenewalTracker.Domain.Entities;

public class RenewalStatusLog
{
    public Guid Id { get; set; }
    public Guid PolicyId { get; set; }
    public RenewalStatus Status { get; set; }
    public DateTime UpdatedAt { get; set; }
    public Guid UpdatedByUserId { get; set; }

    public Policy? Policy { get; set; }
}
