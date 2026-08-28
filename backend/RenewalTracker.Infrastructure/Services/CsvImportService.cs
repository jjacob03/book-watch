using System.Globalization;
using CsvHelper;
using CsvHelper.Configuration;
using Microsoft.EntityFrameworkCore;
using RenewalTracker.Domain.Entities;
using RenewalTracker.Domain.Enums;
using RenewalTracker.Infrastructure.Data;

namespace RenewalTracker.Infrastructure.Services;

/// <summary>
/// Header-agnostic CSV import: <see cref="PreviewAsync"/> just reads the header row (plus a
/// few sample rows) so the frontend can show a mapping UI; <see cref="ImportAsync"/> takes the
/// confirmed source-column -&gt; target-field mapping, persists it as the tenant's
/// <see cref="ImportColumnMapping"/> for next time, and imports the rows.
/// </summary>
public class CsvImportService(AppDbContext db)
{
    private static readonly CsvConfiguration CsvConfig = new(CultureInfo.InvariantCulture)
    {
        HeaderValidated = null,
        MissingFieldFound = null
    };

    public async Task<CsvPreviewResult> PreviewAsync(Stream csvStream, int sampleRowCount = 5)
    {
        using var reader = new StreamReader(csvStream);
        using var csv = new CsvReader(reader, CsvConfig);

        await csv.ReadAsync();
        csv.ReadHeader();
        var columns = (csv.HeaderRecord ?? []).ToList();

        var samples = new List<IReadOnlyDictionary<string, string>> ();
        while (samples.Count < sampleRowCount && await csv.ReadAsync())
        {
            var row = columns.ToDictionary(col => col, col => csv.GetField(col) ?? string.Empty);
            samples.Add(row);
        }

        return new CsvPreviewResult(columns, samples);
    }

    /// <param name="columnMapping">Source CSV column name -&gt; <see cref="ImportTargetField"/> value.</param>
    public async Task<CsvImportSummary> ImportAsync(Guid tenantId, Stream csvStream, IReadOnlyDictionary<string, string> columnMapping)
    {
        await SaveMappingAsync(tenantId, columnMapping);

        var targetToSource = columnMapping.ToDictionary(kv => kv.Value, kv => kv.Key);
        var warnings = new List<string>();

        using var reader = new StreamReader(csvStream);
        using var csv = new CsvReader(reader, CsvConfig);
        await csv.ReadAsync();
        csv.ReadHeader();

        var newClients = new List<Client>();
        var rowNumber = 1;
        while (await csv.ReadAsync())
        {
            rowNumber++;
            var client = ParseRow(csv, targetToSource, rowNumber, warnings);
            if (client is not null)
            {
                client.TenantId = tenantId;
                newClients.Add(client);
            }
        }

        // Each import is a full refresh of this tenant's book of business, matching how the
        // reference UI treats a CSV upload (replace, not merge) — the CSV is the source of truth.
        var existingClients = await db.Clients.Where(c => c.TenantId == tenantId).ToListAsync();
        db.Clients.RemoveRange(existingClients);
        await db.Clients.AddRangeAsync(newClients);
        await db.SaveChangesAsync();

        return new CsvImportSummary(
            newClients.Count,
            newClients.Sum(c => c.Policies.Count),
            warnings);
    }

    private static Client? ParseRow(CsvReader csv, IReadOnlyDictionary<string, string> targetToSource, int rowNumber, List<string> warnings)
    {
        string? Field(string target) =>
            targetToSource.TryGetValue(target, out var source) ? csv.GetField(source) : null;

        var name = Field(ImportTargetField.ClientName);
        if (string.IsNullOrWhiteSpace(name))
        {
            warnings.Add($"Row {rowNumber}: skipped, no client name");
            return null;
        }

        if (!TryParseDate(Field(ImportTargetField.RenewalDate), out var renewalDate))
        {
            warnings.Add($"Row {rowNumber} ({name}): missing/invalid renewal date, skipped");
            return null;
        }

        if (!TryParseDate(Field(ImportTargetField.LastContactDate), out var lastContactDate))
        {
            lastContactDate = DateTime.UtcNow;
            warnings.Add($"Row {rowNumber} ({name}): missing/invalid last contact date, defaulted to today");
        }

        var policyTypesRaw = Field(ImportTargetField.PolicyTypes) ?? string.Empty;
        var policies = new List<Policy>();
        foreach (var token in policyTypesRaw.Split([',', ';'], StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
        {
            if (Enum.TryParse<PolicyType>(token, ignoreCase: true, out var type))
            {
                policies.Add(new Policy { Type = type, RenewalDate = renewalDate });
            }
            else
            {
                warnings.Add($"Row {rowNumber} ({name}): unrecognized policy type '{token}', skipped");
            }
        }

        return new Client
        {
            Name = name.Trim(),
            LastContactDate = lastContactDate,
            Policies = policies
        };
    }

    private static bool TryParseDate(string? raw, out DateTime date)
    {
        date = default;
        if (string.IsNullOrWhiteSpace(raw) ||
            !DateTime.TryParse(raw, CultureInfo.InvariantCulture, DateTimeStyles.None, out date))
        {
            return false;
        }

        // Npgsql requires Kind=Utc for "timestamp with time zone" columns; these CSV dates
        // carry no time zone info to begin with, so treating them as UTC is the sane default.
        date = DateTime.SpecifyKind(date, DateTimeKind.Utc);
        return true;
    }

    private async Task SaveMappingAsync(Guid tenantId, IReadOnlyDictionary<string, string> columnMapping)
    {
        var existing = await db.ImportColumnMappings.Where(m => m.TenantId == tenantId).ToListAsync();
        db.ImportColumnMappings.RemoveRange(existing);

        foreach (var (sourceColumn, targetField) in columnMapping)
        {
            db.ImportColumnMappings.Add(new ImportColumnMapping
            {
                TenantId = tenantId,
                SourceColumnName = sourceColumn,
                TargetField = targetField
            });
        }

        await db.SaveChangesAsync();
    }
}
