using RenewalTracker.Domain.BusinessLogic;
using RenewalTracker.Domain.Entities;
using RenewalTracker.Domain.Enums;

namespace RenewalTracker.Tests;

public class CrossSellRuleEngineTests
{
    private static readonly CrossSellRule[] Rules =
    [
        new() { HasPolicyType = PolicyType.Auto, MissingPolicyType = PolicyType.Home, Message = "No home policy on file" },
        new() { HasPolicyType = PolicyType.Home, MissingPolicyType = PolicyType.Auto, Message = "No auto policy on file" },
        new() { HasPolicyType = PolicyType.Auto, MissingPolicyType = PolicyType.Life, Message = "No life policy on file" },
        new() { HasPolicyType = PolicyType.Home, MissingPolicyType = PolicyType.Life, Message = "No life policy on file" }
    ];

    [Fact]
    public void Auto_only_client_is_missing_home_and_life()
    {
        var gaps = CrossSellRuleEngine.FindGaps([PolicyType.Auto], Rules);

        Assert.Equal(["No home policy on file", "No life policy on file"], gaps);
    }

    [Fact]
    public void Client_with_all_types_has_no_gaps()
    {
        var gaps = CrossSellRuleEngine.FindGaps([PolicyType.Auto, PolicyType.Home, PolicyType.Life], Rules);

        Assert.Empty(gaps);
    }

    [Fact]
    public void Duplicate_gap_messages_across_rules_are_deduplicated()
    {
        // Both the Auto->Life and Home->Life rules would fire for a client with neither Life.
        var gaps = CrossSellRuleEngine.FindGaps([PolicyType.Auto, PolicyType.Home], Rules);

        Assert.Equal(["No life policy on file"], gaps);
    }

    [Fact]
    public void No_rules_configured_means_no_gaps()
    {
        var gaps = CrossSellRuleEngine.FindGaps([PolicyType.Auto], []);

        Assert.Empty(gaps);
    }
}
