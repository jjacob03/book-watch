using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using RenewalTracker.Api.Common;
using RenewalTracker.Domain.Entities;
using RenewalTracker.Infrastructure.Services;

namespace RenewalTracker.Api.Imports;

public record ConfirmImportRequest(Dictionary<string, string> ColumnMapping);

[Route("api/imports")]
public class ImportsController(CsvImportService importService) : ApiControllerBase
{
    /// <summary>Upload a CSV, get back its detected columns (and a few sample rows) for the mapping UI.</summary>
    [HttpPost("preview")]
    public async Task<ActionResult<CsvPreviewResult>> Preview(IFormFile file)
    {
        if (file.Length == 0)
        {
            return BadRequest(new { message = "Empty file" });
        }

        await using var stream = file.OpenReadStream();
        var result = await importService.PreviewAsync(stream);
        return Ok(new
        {
            result.Columns,
            result.SampleRows,
            targetFields = ImportTargetField.All
        });
    }

    /// <summary>
    /// Confirm the column mapping and run the import. `file` is the same CSV re-uploaded
    /// alongside the mapping (kept stateless — no server-side upload staging between calls).
    /// `mapping` is a JSON-encoded ConfirmImportRequest since this is a multipart form.
    /// </summary>
    [HttpPost("confirm")]
    public async Task<ActionResult<CsvImportSummary>> Confirm(IFormFile file, [FromForm] string mapping)
    {
        var request = JsonSerializer.Deserialize<ConfirmImportRequest>(mapping, new JsonSerializerOptions(JsonSerializerDefaults.Web));
        if (request is null || request.ColumnMapping.Count == 0)
        {
            return BadRequest(new { message = "Column mapping is required" });
        }

        await using var stream = file.OpenReadStream();
        var summary = await importService.ImportAsync(CurrentTenantId, stream, request.ColumnMapping);
        return Ok(summary);
    }
}
