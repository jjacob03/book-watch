using RenewalTracker.Domain.BusinessLogic;
using RenewalTracker.Domain.Enums;

namespace RenewalTracker.Tests;

public class UrgencyCalculatorTests
{
    private static readonly DateOnly Today = new(2026, 8, 27);

    [Theory]
    [InlineData(2026, 8, 20, -7, UrgencyBucket.Overdue)]
    [InlineData(2026, 8, 27, 0, UrgencyBucket.DueSoon)]
    [InlineData(2026, 9, 26, 30, UrgencyBucket.DueSoon)]
    [InlineData(2026, 9, 27, 31, UrgencyBucket.Upcoming)]
    [InlineData(2026, 11, 25, 90, UrgencyBucket.Upcoming)]
    [InlineData(2026, 11, 26, 91, UrgencyBucket.Later)]
    public void Calculate_returns_expected_days_and_bucket(int y, int m, int d, int expectedDays, UrgencyBucket expectedBucket)
    {
        var result = UrgencyCalculator.Calculate(new DateOnly(y, m, d), Today);

        Assert.Equal(expectedDays, result.DaysUntilRenewal);
        Assert.Equal(expectedBucket, result.Bucket);
    }
}
