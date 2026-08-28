namespace RenewalTracker.Domain.Enums;

/// <summary>Urgency of an upcoming renewal, derived from days-until-renewal by <see cref="BusinessLogic.UrgencyCalculator"/>.</summary>
public enum UrgencyBucket
{
    Overdue,
    DueSoon,
    Upcoming,
    Later
}
