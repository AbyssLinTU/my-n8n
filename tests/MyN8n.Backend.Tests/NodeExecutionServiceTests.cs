using System.Text.Json;
using MyN8n.Backend.DTOs;
using MyN8n.Backend.Data;
using MyN8n.Backend.Services;
using Microsoft.EntityFrameworkCore;

namespace MyN8n.Backend.Tests;

public class NodeExecutionServiceTests
{
    private static NodeExecutionService CreateService()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>().Options;
        return new NodeExecutionService(new StubHttpClientFactory(), new AppDbContext(options));
    }

    private static JsonElement Json(string raw) => JsonSerializer.Deserialize<JsonElement>(raw);

    private static string Serialize(object value) => JsonSerializer.Serialize(value);

    [Fact]
    public void EvaluateTemplate_ReturnsEmpty_ForNullTemplate()
    {
        Assert.Equal(string.Empty, CreateService().EvaluateTemplate(null, null));
    }

    [Fact]
    public void EvaluateTemplate_ReturnsTemplate_WhenNoPlaceholders()
    {
        Assert.Equal("plain text", CreateService().EvaluateTemplate("plain text", null));
    }

    [Fact]
    public void EvaluateTemplate_ReplacesInputPlaceholder()
    {
        var input = Json("{\"name\":\"Alex\"}");

        var result = CreateService().EvaluateTemplate("Hello {{$input.name}}", input);

        Assert.Equal("Hello Alex", result);
    }

    [Fact]
    public async Task ExecuteStep_Trigger_Returns200()
    {
        var dto = new NodeStepExecuteDto("trigger", null, null, null, null, null, null, null);

        var (status, result) = await CreateService().ExecuteStepAsync(dto);

        Assert.Equal(200, status);
        Assert.Contains("trigger_fired", Serialize(result));
    }

    [Fact]
    public async Task ExecuteStep_Crypto_Sha256_MatchesKnownDigest()
    {
        var dto = new NodeStepExecuteDto("crypto", null, null, "abc", null, null, "SHA256", null);

        var (status, result) = await CreateService().ExecuteStepAsync(dto);

        Assert.Equal(200, status);
        Assert.Contains("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad", Serialize(result));
    }

    [Fact]
    public async Task ExecuteStep_Crypto_Base64Encode_EncodesPrompt()
    {
        var dto = new NodeStepExecuteDto("crypto", null, null, "hello", null, null, "BASE64", null);

        var (_, result) = await CreateService().ExecuteStepAsync(dto);

        Assert.Contains("aGVsbG8=", Serialize(result));
    }

    [Fact]
    public async Task ExecuteStep_Router_EqualsMatch_ReportsTrue()
    {
        var input = Json("{\"id\":1}");
        var dto = new NodeStepExecuteDto("router", "id", null, null, null, null, "equals", input);

        var (status, result) = await CreateService().ExecuteStepAsync(dto);

        Assert.Equal(200, status);
        Assert.Contains("true", Serialize(result).ToLowerInvariant());
    }

    [Fact]
    public async Task ExecuteStep_Router_EqualsMismatch_ReportsFalse()
    {
        var input = Json("{\"id\":2}");
        var dto = new NodeStepExecuteDto("router", "id", "1", null, null, null, "equals", input);

        var (status, result) = await CreateService().ExecuteStepAsync(dto);

        Assert.Equal(200, status);
        Assert.Contains("false", Serialize(result).ToLowerInvariant());
    }
}
