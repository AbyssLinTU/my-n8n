using System.Text.Json;
using System.Text.Json.Serialization;

namespace MyN8n.Backend.Models;

public class User
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string Email { get; set; } = string.Empty;
    [JsonIgnore]
    public string Password { get; set; } = string.Empty;
    public string? Name { get; set; }
    public string Role { get; set; } = "USER";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    [JsonIgnore]
    public List<Workflow> Workflows { get; set; } = new();
    [JsonIgnore]
    public List<Credential> Credentials { get; set; } = new();
    [JsonIgnore]
    public List<Execution> Executions { get; set; } = new();
    [JsonIgnore]
    public List<RefreshToken> RefreshTokens { get; set; } = new();
}

public class Workflow
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string UserId { get; set; } = string.Empty;
    [JsonIgnore]
    public User? User { get; set; }
    public string Title { get; set; } = string.Empty;
    public JsonElement Content { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    [JsonIgnore]
    public List<Execution> Executions { get; set; } = new();
}

public class Credential
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string UserId { get; set; } = string.Empty;
    [JsonIgnore]
    public User? User { get; set; }
    public string Name { get; set; } = string.Empty;
    public JsonElement Content { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class Execution
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string UserId { get; set; } = string.Empty;
    [JsonIgnore]
    public User? User { get; set; }
    public string WorkflowId { get; set; } = string.Empty;
    [JsonIgnore]
    public Workflow? Workflow { get; set; }
    public string Status { get; set; } = "QUEUED";
    public DateTime UsedByTime { get; set; } = DateTime.UtcNow;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class RefreshToken
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string UserId { get; set; } = string.Empty;
    public User? User { get; set; }
    public string Token { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
