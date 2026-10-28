using System.Text.Json;
using MyN8n.Backend.DTOs;
using MyN8n.Backend.Errors;

namespace MyN8n.Backend.Utils;

public static class RequestValidator
{
    private static readonly HashSet<string> ValidExecutionStatuses = new()
    {
        "QUEUED", "RUNNING", "SUCCEEDED", "FAILED", "CANCELLED"
    };

    public static void ValidateResourceId(string? id, string route)
    {
        if (string.IsNullOrEmpty(id))
        {
            ThrowValidationError(route, "id: String must contain at least 1 character(s)");
        }
    }

    public static (string Title, JsonElement Content) ValidateWorkflowCreate(WorkflowCreateDto? dto, string route)
    {
        var issues = new List<string>();
        var title = dto?.Title?.Trim() ?? string.Empty;

        if (string.IsNullOrEmpty(title))
        {
            issues.Add("title: Required");
        }
        else if (title.Length > 160)
        {
            issues.Add("title: String must contain at most 160 character(s)");
        }

        if (dto?.Content == null ||
            (dto.Content.Value.ValueKind != JsonValueKind.Object && dto.Content.Value.ValueKind != JsonValueKind.Array))
        {
            issues.Add("content: Invalid input");
        }

        if (issues.Count > 0)
        {
            ThrowValidationError(route, issues.ToArray());
        }

        return (title, dto!.Content!.Value);
    }

    public static (string? Title, JsonElement? Content) ValidateWorkflowUpdate(WorkflowUpdateDto? dto, string route)
    {
        var issues = new List<string>();
        string? title = null;

        if (dto?.Title != null)
        {
            title = dto.Title.Trim();
            if (title.Length == 0)
            {
                issues.Add("title: String must contain at least 1 character(s)");
            }
            else if (title.Length > 160)
            {
                issues.Add("title: String must contain at most 160 character(s)");
            }
        }

        if (dto?.Content != null &&
            dto.Content.Value.ValueKind != JsonValueKind.Undefined &&
            dto.Content.Value.ValueKind != JsonValueKind.Null &&
            dto.Content.Value.ValueKind != JsonValueKind.Object &&
            dto.Content.Value.ValueKind != JsonValueKind.Array)
        {
            issues.Add("content: Invalid input");
        }

        if (issues.Count > 0)
        {
            ThrowValidationError(route, issues.ToArray());
        }

        JsonElement? content = (dto?.Content != null &&
                                dto.Content.Value.ValueKind != JsonValueKind.Undefined &&
                                dto.Content.Value.ValueKind != JsonValueKind.Null)
            ? dto.Content.Value
            : null;

        return (title, content);
    }

    public static (string Name, JsonElement Content) ValidateCredentialCreate(CredentialCreateDto? dto, string route)
    {
        var issues = new List<string>();
        var name = dto?.Name?.Trim() ?? string.Empty;

        if (string.IsNullOrEmpty(name))
        {
            issues.Add("name: Required");
        }
        else if (name.Length > 160)
        {
            issues.Add("name: String must contain at most 160 character(s)");
        }

        if (dto?.Content == null || dto.Content.Value.ValueKind != JsonValueKind.Object)
        {
            issues.Add("content: Expected object");
        }

        if (issues.Count > 0)
        {
            ThrowValidationError(route, issues.ToArray());
        }

        return (name, dto!.Content!.Value);
    }

    public static (string? Name, JsonElement? Content) ValidateCredentialUpdate(CredentialUpdateDto? dto, string route)
    {
        var issues = new List<string>();
        string? name = null;

        if (dto?.Name != null)
        {
            name = dto.Name.Trim();
            if (name.Length == 0)
            {
                issues.Add("name: String must contain at least 1 character(s)");
            }
            else if (name.Length > 160)
            {
                issues.Add("name: String must contain at most 160 character(s)");
            }
        }

        if (dto?.Content != null &&
            dto.Content.Value.ValueKind != JsonValueKind.Undefined &&
            dto.Content.Value.ValueKind != JsonValueKind.Null &&
            dto.Content.Value.ValueKind != JsonValueKind.Object)
        {
            issues.Add("content: Expected object");
        }

        if (issues.Count > 0)
        {
            ThrowValidationError(route, issues.ToArray());
        }

        JsonElement? content = (dto?.Content != null &&
                                dto.Content.Value.ValueKind != JsonValueKind.Undefined &&
                                dto.Content.Value.ValueKind != JsonValueKind.Null)
            ? dto.Content.Value
            : null;

        return (name, content);
    }

    public static string ValidateExecutionCreate(ExecutionCreateDto? dto, string route)
    {
        if (string.IsNullOrEmpty(dto?.WorkflowId))
        {
            ThrowValidationError(route, "workflowId: String must contain at least 1 character(s)");
        }
        return dto!.WorkflowId!;
    }

    public static string? ValidateExecutionUpdate(ExecutionUpdateDto? dto, string route)
    {
        if (dto?.Status != null && !ValidExecutionStatuses.Contains(dto.Status))
        {
            ThrowValidationError(route, $"status: Invalid enum value. Expected 'QUEUED' | 'RUNNING' | 'SUCCEEDED' | 'FAILED' | 'CANCELLED', received '{dto.Status}'");
        }
        return dto?.Status;
    }

    public static (bool HasName, string? Name) ValidateUserUpdate(JsonElement body, string route)
    {
        if (body.ValueKind != JsonValueKind.Object)
        {
            ThrowValidationError(route, "body: Expected object");
        }

        if (!body.TryGetProperty("name", out var nameProp))
        {
            return (false, null);
        }

        if (nameProp.ValueKind == JsonValueKind.Null)
        {
            return (true, null);
        }

        if (nameProp.ValueKind != JsonValueKind.String)
        {
            ThrowValidationError(route, "name: Expected string");
        }

        var trimmed = nameProp.GetString()!.Trim();
        if (trimmed.Length == 0)
        {
            ThrowValidationError(route, "name: String must contain at least 1 character(s)");
        }
        if (trimmed.Length > 120)
        {
            ThrowValidationError(route, "name: String must contain at most 120 character(s)");
        }

        return (true, trimmed);
    }

    private static void ThrowValidationError(string route, params string[] issues)
    {
        throw new BadRequestError(
            "Request validation failed",
            route,
            issues,
            "Correct the request body and try again."
        );
    }
}
