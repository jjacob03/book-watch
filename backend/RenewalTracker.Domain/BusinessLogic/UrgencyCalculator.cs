using RenewalTracker.Domain.Enums;

namespace RenewalTracker.Domain.BusinessLogic;

public readonly record struct UrgencyResult(int DaysUntilRenewal, UrgencyBucket Bucket);

/// <summary>Turns a renewal date into a day count and urgency bucket, relative to a given "today".</summary>
public static class UrgencyCalculator
{
    public const int DueSoonThresholdDays = 30;
    public const int UpcomingThresholdDays = 90;

    public static UrgencyResult Calculate(DateOnly renewalDate, DateOnly today)
    {
        var days = renewalDate.DayNumber - today.DayNumber;
        var bucket = days switch
        {
            < 0 => UrgencyBucket.Overdue,
            _ when days <= DueSoonThresholdDays => UrgencyBucket.DueSoon,
            _ when days <= UpcomingThresholdDays => UrgencyBucket.Upcoming,
            _ => UrgencyBucket.Later
        };
        return new UrgencyResult(days, bucket);
    }

    public static UrgencyResult Calculate(DateTime renewalDate, DateTime today) =>
        Calculate(DateOnly.FromDateTime(renewalDate), DateOnly.FromDateTime(today));
}
