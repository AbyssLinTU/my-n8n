using System.Text.Json;
using MyN8n.Backend.DTOs;
using MyN8n.Backend.Errors;
using MyN8n.Backend.Utils;

namespace MyN8n.Backend.Tests;

public class RequestValidatorTests
{
    private const string Route = "/api/workflows";

    private static JsonElement Json(string raw) => JsonSerializer.Deserialize<JsonElement>(raw);

    [Fact]
    public void ValidateResourceId_Throws_WhenIdEmpty()
    {
        Assert.Throws<BadRequestError>(() => RequestValidator.ValidateResourceId(string.Empty, Route));
    }

    [Fact]
    public void ValidateResourceId_Passes_WhenIdPresent()
    {
        RequestValidator.ValidateResourceId("abc", Route);
    }

    [Fact]
    public void ValidateWorkflowCreate_ReturnsTrimmedTitleAndContent()
    {
        var dto = new WorkflowCreateDto("  My flow  ", Json("{\"nodes\":[]}"), "user-1");

        var (title, content) = RequestValidator.ValidateWorkflowCreate(dto, Route);

        Assert.Equal("My flow", title);
        Assert.Equal(JsonValueKind.Object, content.ValueKind);
    }

    [Fact]
    public void ValidateWorkflowCreate_Throws_WhenTitleMissing()
    {
        var dto = new WorkflowCreateDto(null, Json("{}"), "user-1");

        Assert.Throws<BadRequestError>(() => RequestValidator.ValidateWorkflowCreate(dto, Route));
    }

    [Fact]
    public void ValidateWorkflowCreate_Throws_WhenTitleTooLong()
    {
        var dto = new WorkflowCreateDto(new string('a', 161), Json("{}"), "user-1");

        Assert.Throws<BadRequestError>(() => RequestValidator.ValidateWorkflowCreate(dto, Route));
    }

    [Fact]
    public void ValidateWorkflowCreate_Throws_WhenContentIsScalar()
    {
        var dto = new WorkflowCreateDto("flow", Json("\"text\""), "user-1");

        Assert.Throws<BadRequestError>(() => RequestValidator.ValidateWorkflowCreate(dto, Route));
    }

    [Fact]
    public void ValidateWorkflowCreate_Throws_WhenDtoNull()
    {
        Assert.Throws<BadRequestError>(() => RequestValidator.ValidateWorkflowCreate(null, Route));
    }
}
