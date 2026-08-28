namespace RenewalTracker.Domain.BusinessLogic;

/// <summary>Flags clients who haven't been contacted in a while.</summary>
public static class StaleClientDetector
{
    /// <summary>Default staleness threshold in days. Not yet per-tenant configurable — see PROJECT_SPEC.md.</summary>
    public const int DefaultStaleThresholdDays = 150;

    public static bool IsStale(DateOnly lastContactDate, DateOnly today, int thresholdDays = DefaultStaleThresholdDays) =>
        DaysSinceContact(lastContactDate, today) >= thresholdDays;

    public static int DaysSinceContact(DateOnly lastContactDate, DateOnly today) =>
        today.DayNumber - lastContactDate.DayNumber;

    public static bool IsStale(DateTime lastContactDate, DateTime today, int thresholdDays = DefaultStaleThresholdDays) =>
        IsStale(DateOnly.FromDateTime(lastContactDate), DateOnly.FromDateTime(today), thresholdDays);

    public static int DaysSinceContact(DateTime lastContactDate, DateTime today) =>
        DaysSinceContact(DateOnly.FromDateTime(lastContactDate), DateOnly.FromDateTime(today));
}
