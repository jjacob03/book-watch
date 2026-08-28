namespace RenewalTracker.Domain.Entities;

public class Client
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    public string Name { get; set; } = string.Empty;
    public DateTime LastContactDate { get; set; }

    public Tenant? Tenant { get; set; }
    public List<Policy> Policies { get; set; } = [];
}
