using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using MyN8n.Backend.Data;
using MyN8n.Backend.Errors;
using MyN8n.Backend.Models;
using MyN8n.Backend.Utils;

namespace MyN8n.Backend.Services;

public class WorkflowService
{
    private readonly AppDbContext _db;
    private readonly IRedisService _redis;
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public WorkflowService(AppDbContext db, IRedisService redis)
    {
        _db = db;
        _redis = redis;
    }

    private static NotFoundError WorkflowNotFound(string id) => new(
        $"Workflow with ID '{id}' not found",
        "WorkflowService",
        new[] { "The workflow does not exist or does not belong to the current user." },
        "Use a workflow from the current workspace."
    );

    public Task<List<Workflow>> GetAllWorkflowsAsync(string userId)
    {
        return GetWorkflowsByUserIdAsync(userId, userId);
    }

    public async Task<List<Workflow>> GetWorkflowsByUserIdAsync(string requesterId, string userId)
    {
        if (requesterId != userId)
        {
            return new List<Workflow>();
        }

        var cached = await _redis.GetAsync($"workflows:{userId}");
        if (!string.IsNullOrEmpty(cached))
        {
            var parsed = JsonSerializer.Deserialize<List<Workflow>>(cached, JsonOptions);
            if (parsed != null) return parsed;
        }

        var workflows = await _db.Workflows
            .AsNoTracking()
            .Where(w => w.UserId == userId)
            .OrderByDescending(w => w.UpdatedAt)
            .ToListAsync();

        await _redis.SetAsync($"workflows:{userId}", JsonSerializer.Serialize(workflows, JsonOptions), TimeSpan.FromMinutes(15));
        return workflows;
    }

    public async Task<Workflow> GetWorkflowByIdAsync(string userId, string id)
    {
        var cached = await _redis.GetAsync($"workflow:{id}");
        if (!string.IsNullOrEmpty(cached))
        {
            var parsed = JsonSerializer.Deserialize<Workflow>(cached, JsonOptions);
            if (parsed != null) return parsed;
        }

        var workflow = await _db.Workflows
            .AsNoTracking()
            .FirstOrDefaultAsync(w => w.Id == id && w.UserId == userId);

        if (workflow == null) throw WorkflowNotFound(id);

        await _redis.SetAsync($"workflow:{id}", JsonSerializer.Serialize(workflow, JsonOptions), TimeSpan.FromMinutes(15));
        return workflow;
    }

    public async Task<Workflow> CreateWorkflowAsync(string userId, string title, JsonElement content)
    {
        var now = DateTime.UtcNow;
        var workflow = new Workflow
        {
            Id = Guid.NewGuid().ToString(),
            UserId = userId,
            Title = title,
            Content = content.Clone(),
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.Workflows.Add(workflow);
        await _db.SaveChangesAsync();

        await _redis.DelAsync($"workflows:{userId}");
        return workflow;
    }

    public async Task<Workflow> UpdateWorkflowAsync(string userId, string id, string? title, JsonElement? content)
    {
        await GetWorkflowByIdAsync(userId, id);

        var workflow = await _db.Workflows.FirstOrDefaultAsync(w => w.Id == id);
        if (workflow == null) throw WorkflowNotFound(id);

        if (title != null)
        {
            workflow.Title = title;
        }

        if (content != null)
        {
            workflow.Content = content.Value.Clone();
        }

        workflow.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        await _redis.DelAsync($"workflow:{id}", $"workflows:{userId}");
        return workflow;
    }

    public async Task<Workflow> DeleteWorkflowAsync(string userId, string id)
    {
        await GetWorkflowByIdAsync(userId, id);

        var workflow = await _db.Workflows.FirstOrDefaultAsync(w => w.Id == id);
        if (workflow == null) throw WorkflowNotFound(id);

        _db.Workflows.Remove(workflow);
        await _db.SaveChangesAsync();

        await _redis.DelAsync($"workflow:{id}", $"workflows:{userId}");
        return workflow;
    }
}
