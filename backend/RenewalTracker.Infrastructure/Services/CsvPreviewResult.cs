namespace RenewalTracker.Infrastructure.Services;

/// <summary>Detected header row from an uploaded CSV, plus a couple of sample rows for the mapping UI.</summary>
public record CsvPreviewResult(IReadOnlyList<string> Columns, IReadOnlyList<IReadOnlyDictionary<string, string>> SampleRows);

public record CsvImportSummary(int ClientsImported, int PoliciesImported, IReadOnlyList<string> Warnings);
