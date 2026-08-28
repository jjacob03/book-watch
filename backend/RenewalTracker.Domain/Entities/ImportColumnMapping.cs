namespace RenewalTracker.Domain.Entities;

/// <summary>
/// Maps a tenant's own CSV export column header (e.g. "Insured Name") to one of our
/// known import target fields (e.g. "ClientName"), so repeat imports from the same
/// source don't need remapping. See <see cref="ImportTargetField"/> for the fixed set
/// of targets a column can map to.
/// </summary>
public class ImportColumnMapping
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    public string SourceColumnName { get; set; } = string.Empty;
    public string TargetField { get; set; } = string.Empty;

    public Tenant? Tenant { get; set; }
}

/// <summary>The fixed set of fields a tenant's CSV columns can be mapped onto.</summary>
public static class ImportTargetField
{
    public const string ClientName = "ClientName";
    public const string PolicyTypes = "PolicyTypes";
    public const string RenewalDate = "RenewalDate";
    public const string LastContactDate = "LastContactDate";

    public static readonly string[] All = [ClientName, PolicyTypes, RenewalDate, LastContactDate];
}
