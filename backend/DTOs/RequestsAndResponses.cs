using System.Text.Json;

namespace MyN8n.Backend.DTOs;

public record RegisterDto(string? Email, string? Password, string? Name);
public record LoginDto(string? Email, string? Password);
public record RefreshDto(string? RefreshToken);
public record LogoutDto(string? RefreshToken);

public record WorkflowCreateDto(string? Title, JsonElement? Content, string? UserId);
public record WorkflowUpdateDto(string? Title, JsonElement? Content, string? UserId);

public record CredentialCreateDto(string? Name, JsonElement? Content, string? UserId);
public record CredentialUpdateDto(string? Name, JsonElement? Content, string? UserId);

public record ExecutionCreateDto(string? WorkflowId, string? Status, JsonElement? UsedByTime, string? UserId);
public record ExecutionUpdateDto(string? Status, string? UserId);

public record NodeStepExecuteDto(
    string? Category,
    string? Url,
    string? ApiKey,
    string? Prompt,
    string? Code,
    string? Payload,
    string? Method,
    JsonElement? InputContext,
    JsonElement? GlobalNodes = null,
    string? Table = null,
    string? Column = null,
    string? Value = null,
    string? Model = null
);

public record UserUpdateDto(string? Name);

public record PublicUserDto(
    string Id,
    string Email,
    string? Name,
    string Role,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public record PublicCredentialContentDto(string Type, string Provider);

public record PublicCredentialDto(
    string Id,
    string UserId,
    string Name,
    PublicCredentialContentDto Content,
    DateTime CreatedAt,
    DateTime UpdatedAt
);
