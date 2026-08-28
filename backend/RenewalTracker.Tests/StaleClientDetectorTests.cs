using RenewalTracker.Domain.BusinessLogic;

namespace RenewalTracker.Tests;

public class StaleClientDetectorTests
{
    private static readonly DateOnly Today = new(2026, 8, 27);

    [Fact]
    public void Client_contacted_149_days_ago_is_not_stale()
    {
        var lastContact = Today.AddDays(-149);

        Assert.False(StaleClientDetector.IsStale(lastContact, Today));
    }

    [Fact]
    public void Client_contacted_exactly_150_days_ago_is_stale()
    {
        var lastContact = Today.AddDays(-150);

        Assert.True(StaleClientDetector.IsStale(lastContact, Today));
    }

    [Fact]
    public void Custom_threshold_is_respected()
    {
        var lastContact = Today.AddDays(-40);

        Assert.True(StaleClientDetector.IsStale(lastContact, Today, thresholdDays: 30));
        Assert.False(StaleClientDetector.IsStale(lastContact, Today, thresholdDays: 50));
    }
}
