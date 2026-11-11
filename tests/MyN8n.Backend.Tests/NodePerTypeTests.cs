using System.Net;
using System.Text.Json;
using MyN8n.Backend.Data;
using MyN8n.Backend.DTOs;
using MyN8n.Backend.Services;
using Microsoft.EntityFrameworkCore;

namespace MyN8n.Backend.Tests;

public class NodePerTypeTests
{
    private static NodeExecutionService Create(HttpMessageHandler? handler = null)
    {
        var options = new DbContextOptionsBuilder<AppDbContext>().Options;
        return new NodeExecutionService(new StubHttpClientFactory(handler), new AppDbContext(options));
    }

    private static JsonElement Json(string raw) => JsonSerializer.Deserialize<JsonElement>(raw);

    private static string Text(object value) => JsonSerializer.Serialize(value);

    private static NodeStepExecuteDto Step(
        string category,
        string? url = null,
        string? apiKey = null,
        string? prompt = null,
        string? payload = null,
        string? method = null,
        string? inputContext = null) =>
        new(category, url, apiKey, prompt, null, payload, method, inputContext is null ? null : Json(inputContext));

    [Fact]
    public async Task Trigger_ReturnsTriggerFiredEvent()
    {
        var (status, result) = await Create().ExecuteStepAsync(Step("trigger"));

        Assert.Equal(200, status);
        Assert.Contains("trigger_fired", Text(result));
    }

    [Theory]
    [InlineData("1", "1", "Branch TRUE")]
    [InlineData("2", "1", "Branch FALSE")]
    public async Task Router_Equals_RoutesByComparison(string actual, string target, string expectedBranch)
    {
        var step = Step("router", url: "id", apiKey: target, method: "equals", inputContext: $"{{\"id\":{actual}}}");

        var (status, result) = await Create().ExecuteStepAsync(step);

        Assert.Equal(200, status);
        Assert.Contains(expectedBranch, Text(result));
    }

    [Fact]
    public async Task Transform_Fields_PicksOnlyListedFields()
    {
        var step = Step("transform", url: "id,user", inputContext: "{\"id\":1,\"user\":\"a\",\"secret\":\"x\"}");

        var (status, result) = await Create().ExecuteStepAsync(step);
        var json = Text(result);

        Assert.Equal(200, status);
        Assert.Contains("\"id\"", json);
        Assert.Contains("\"user\"", json);
        Assert.DoesNotContain("secret", json);
    }

    [Fact]
    public async Task Crypto_Sha256_ReturnsDigestOfInput()
    {
        var step = Step("crypto", prompt: "abc", method: "SHA256");

        var (status, result) = await Create().ExecuteStepAsync(step);

        Assert.Equal(200, status);
        Assert.Contains("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad", Text(result));
    }

    [Fact]
    public async Task Crypto_TemplateInput_HashesInputValue()
    {
        var step = Step("crypto", prompt: "{{$input}}", method: "SHA256", inputContext: "\"abc\"");

        var (_, result) = await Create().ExecuteStepAsync(step);

        Assert.Contains("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad", Text(result));
    }

    [Fact]
    public async Task Delay_ReturnsOkStatus()
    {
        var (status, _) = await Create().ExecuteStepAsync(Step("delay", url: "50"));

        Assert.Equal(200, status);
    }

    [Fact]
    public async Task Merge_ReturnsOkStatus()
    {
        var (status, _) = await Create().ExecuteStepAsync(Step("merge", inputContext: "[{\"a\":1},{\"b\":2}]"));

        Assert.Equal(200, status);
    }

    [Fact]
    public async Task Email_ReturnsSentWithRecipient()
    {
        var step = Step("email", url: "a@b.c", prompt: "Subj", payload: "Body");

        var (status, result) = await Create().ExecuteStepAsync(step);

        Assert.Equal(200, status);
        Assert.Contains("a@b.c", Text(result));
    }

    [Fact]
    public async Task Telegram_WithoutToken_ReturnsOkStatus()
    {
        var (status, _) = await Create().ExecuteStepAsync(Step("telegram", url: "@chan", prompt: "hello"));

        Assert.Equal(200, status);
    }

    [Fact]
    public async Task Slack_EmptyWebhook_ReturnsSentMockWithoutNetwork()
    {
        var (status, _) = await Create().ExecuteStepAsync(Step("slack", url: "", prompt: "hi"));

        Assert.Equal(200, status);
    }

    [Fact]
    public async Task Slack_RealWebhook_PostsMessage()
    {
        var handler = new CannedHandler(HttpStatusCode.OK, "ok", "text/plain");

        var (status, _) = await Create(handler).ExecuteStepAsync(Step("slack", url: "https://hooks.slack.com/services/T/B/X", prompt: "hi"));

        Assert.Equal(200, status);
        Assert.Single(handler.Requests);
    }

    [Fact]
    public async Task Agent_WithoutKey_ReturnsStubResponseWithPrompt()
    {
        var (status, result) = await Create().ExecuteStepAsync(Step("agent", prompt: "You are a helpful AI assistant."));

        Assert.Equal(200, status);
        Assert.Contains("You are a helpful AI assistant.", Text(result));
    }

    [Fact]
    public async Task Agent_WithOpenAiKey_ReturnsModelReply()
    {
        var body = "{\"choices\":[{\"message\":{\"role\":\"assistant\",\"content\":\"real-model-reply\"}}]}";
        var handler = new CannedHandler(HttpStatusCode.OK, body);

        var (status, result) = await Create(handler).ExecuteStepAsync(Step("agent", apiKey: "sk-test-123", prompt: "hi"));

        Assert.Equal(200, status);
        Assert.Single(handler.Requests);
        Assert.Contains("real-model-reply", Text(result));
    }

    [Fact]
    public async Task Agent_WithOpenAiKey_ReportsUpstreamError()
    {
        var handler = new CannedHandler(HttpStatusCode.Unauthorized, "{\"error\":\"invalid_api_key\"}");

        var (status, _) = await Create(handler).ExecuteStepAsync(Step("agent", apiKey: "sk-bad", prompt: "hi"));

        Assert.Equal(401, status);
    }

    [Fact]
    public async Task Http_Default_ReturnsJsonBody()
    {
        var handler = new CannedHandler(HttpStatusCode.OK, "{\"id\":1}");

        var (status, result) = await Create(handler).ExecuteStepAsync(Step("http", url: "https://example.com/x", method: "GET"));

        Assert.Equal(200, status);
        Assert.Contains("\"id\"", Text(result));
    }

    [Fact]
    public async Task UnknownCategory_FallsBackToHttp()
    {
        var handler = new CannedHandler(HttpStatusCode.OK, "{\"ok\":true}");

        var (status, _) = await Create(handler).ExecuteStepAsync(Step("does-not-exist", url: "https://example.com/y", method: "GET"));

        Assert.Equal(200, status);
        Assert.Single(handler.Requests);
    }

    [Fact]
    public async Task Agent_WithGeminiKey_ReturnsModelReply()
    {
        var body = "{\"candidates\":[{\"content\":{\"parts\":[{\"text\":\"gemini-reply\"}]}}]}";
        var handler = new CannedHandler(HttpStatusCode.OK, body);

        var (status, result) = await Create(handler).ExecuteStepAsync(Step("agent", apiKey: "AIzaSyTest123", prompt: "hi"));

        Assert.Equal(200, status);
        Assert.Single(handler.Requests);
        Assert.Contains("generativelanguage.googleapis.com", handler.Requests[0].RequestUri!.ToString());
        Assert.Equal("AIzaSyTest123", handler.Requests[0].Headers.GetValues("x-goog-api-key").Single());
        Assert.Contains("gemini-reply", Text(result));
    }

    [Fact]
    public async Task Agent_WithGeminiKey_ReportsUpstreamError()
    {
        var handler = new CannedHandler(HttpStatusCode.Forbidden, "{\"error\":\"API key not valid\"}");

        var (status, _) = await Create(handler).ExecuteStepAsync(Step("agent", apiKey: "AIzaBad", prompt: "hi"));

        Assert.Equal(403, status);
    }

    [Fact]
    public async Task Agent_GeminiModelFromRequest_IsUsedInUrl()
    {
        var handler = new CannedHandler(HttpStatusCode.OK, "{\"candidates\":[{\"content\":{\"parts\":[{\"text\":\"m\"}]}}]}");
        var step = new NodeStepExecuteDto("agent", null, "AIzaSyModel", null, null, null, null, Json("{}"), null, Model: "gemini-2.5-flash");

        await Create(handler).ExecuteStepAsync(step);

        Assert.Contains("models/gemini-2.5-flash:generateContent", handler.Requests[0].RequestUri!.ToString());
    }

    [Fact]
    public async Task Agent_ModelFromAnotherProvider_IsIgnored()
    {
        var handler = new CannedHandler(HttpStatusCode.OK, "{\"candidates\":[{\"content\":{\"parts\":[{\"text\":\"m\"}]}}]}");
        var step = new NodeStepExecuteDto("agent", null, "AIzaSyModel", null, null, null, null, Json("{}"), null, Model: "gpt-4o");

        await Create(handler).ExecuteStepAsync(step);

        Assert.Contains("models/gemini-3.8-flash:generateContent", handler.Requests[0].RequestUri!.ToString());
    }

    [Fact]
    public async Task Agent_InjectedModelName_IsRejected()
    {
        var handler = new CannedHandler(HttpStatusCode.OK, "{\"candidates\":[{\"content\":{\"parts\":[{\"text\":\"m\"}]}}]}");
        var step = new NodeStepExecuteDto("agent", null, "AIzaSyModel", null, null, null, null, Json("{}"), null, Model: "gemini-x/../../evil");

        await Create(handler).ExecuteStepAsync(step);

        Assert.DoesNotContain("evil", handler.Requests[0].RequestUri!.ToString());
    }

    [Fact]
    public async Task Agent_UnrecognizedKey_ReturnsBadRequest()
    {
        var (status, result) = await Create().ExecuteStepAsync(Step("agent", apiKey: "my-key-123", prompt: "hi"));

        Assert.Equal(400, status);
        Assert.Contains("Unrecognized API key format", Text(result));
    }

    [Fact]
    public async Task Agent_KeyWithSurroundingSpaces_IsTrimmedAndRouted()
    {
        var handler = new CannedHandler(HttpStatusCode.OK, "{\"candidates\":[{\"content\":{\"parts\":[{\"text\":\"trimmed-ok\"}]}}]}");

        var (status, result) = await Create(handler).ExecuteStepAsync(Step("agent", apiKey: "  AIzaSyTest  ", prompt: "hi"));

        Assert.Equal(200, status);
        Assert.Equal("AIzaSyTest", handler.Requests[0].Headers.GetValues("x-goog-api-key").Single());
        Assert.Contains("trimmed-ok", Text(result));
    }

    [Fact]
    public async Task Agent_WithGeminiKey_RetriesTransientErrorAndSucceeds()
    {
        NodeExecutionService.GeminiRetryDelay = TimeSpan.Zero;
        var ok = "{\"candidates\":[{\"content\":{\"parts\":[{\"text\":\"after-retry\"}]}}]}";
        var handler = new SequenceHandler(
            (HttpStatusCode.ServiceUnavailable, "{\"error\":{\"code\":503}}"),
            (HttpStatusCode.OK, ok));

        var (status, result) = await Create(handler).ExecuteStepAsync(Step("agent", apiKey: "AIzaSyRetry", prompt: "hi"));

        Assert.Equal(200, status);
        Assert.Equal(2, handler.Requests.Count);
        Assert.Contains("after-retry", Text(result));
    }

    [Fact]
    public async Task Agent_WithGeminiKey_GivesUpAfterThreeAttempts()
    {
        NodeExecutionService.GeminiRetryDelay = TimeSpan.Zero;
        var handler = new SequenceHandler((HttpStatusCode.ServiceUnavailable, "{\"error\":{\"code\":503}}"));

        var (status, _) = await Create(handler).ExecuteStepAsync(Step("agent", apiKey: "AIzaSyDown", prompt: "hi"));

        Assert.Equal(503, status);
        Assert.Equal(3, handler.Requests.Count);
    }

    [Fact]
    public async Task Agent_GeminiRequest_ContainsOnlyPrompt_NotInputData()
    {
        var handler = new CannedHandler(HttpStatusCode.OK, "{\"candidates\":[{\"content\":{\"parts\":[{\"text\":\"ok\"}]}}]}");
        var step = new NodeStepExecuteDto("agent", null, "AIzaSyOnly", "Summarize the order", null, null, null, Json("{\"secret\":\"do-not-send\"}"), null);

        var (_, result) = await Create(handler).ExecuteStepAsync(step);
        var body = handler.RequestBodies[0];

        Assert.Contains("Summarize the order", body);
        Assert.DoesNotContain("do-not-send", body);
        Assert.DoesNotContain("do-not-send", Text(result));
    }

    [Fact]
    public async Task Agent_OpenAiRequest_ContainsOnlyPrompt_NotInputData()
    {
        var handler = new CannedHandler(HttpStatusCode.OK, "{\"choices\":[{\"message\":{\"content\":\"ok\"}}]}");
        var step = new NodeStepExecuteDto("agent", null, "sk-only-prompt", "Summarize the order", null, null, null, Json("{\"secret\":\"do-not-send\"}"), null);

        var (_, result) = await Create(handler).ExecuteStepAsync(step);
        var body = handler.RequestBodies[0];

        Assert.Contains("Summarize the order", body);
        Assert.DoesNotContain("do-not-send", body);
        Assert.DoesNotContain("do-not-send", Text(result));
    }
}
