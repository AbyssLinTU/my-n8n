using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using MyN8n.Backend.Data;
using MyN8n.Backend.Errors;
using MyN8n.Backend.Models;
using MyN8n.Backend.Utils;

namespace MyN8n.Backend.Services;

public class ExecutionService
{
    private readonly AppDbContext _db;
    private readonly IRedisService _redis;
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public ExecutionService(AppDbContext db, IRedisService redis)
    {
        _db = db;
        _redis = redis;
    }

    private static NotFoundError ExecutionNotFound(string id) => new(
        $"Execution with ID '{id}' not found",
        "ExecutionService",
        new[] { "The execution does not exist or does not belong to the current user." },
        "Use an execution from the current workspace."
    );

    public async Task<List<Execution>> GetAllExecutionsAsync(string userId)
    {
        var cached = await _redis.GetAsync($"executions:{userId}");
        if (!string.IsNullOrEmpty(cached))
        {
            var parsed = JsonSerializer.Deserialize<List<Execution>>(cached, JsonOptions);
            if (parsed != null) return parsed;
        }

        var executions = await _db.Executions
            .AsNoTracking()
            .Where(e => e.UserId == userId)
            .OrderByDescending(e => e.CreatedAt)
            .ToListAsync();

        await _redis.SetAsync($"executions:{userId}", JsonSerializer.Serialize(executions, JsonOptions), TimeSpan.FromMinutes(15));
        return executions;
    }

    public async Task<List<Execution>> GetExecutionsByUserIdAsync(string requesterId, string userId)
    {
        if (requesterId != userId) return new List<Execution>();
        return await GetAllExecutionsAsync(requesterId);
    }

    public async Task<Execution> GetExecutionByIdAsync(string userId, string id)
    {
        var cached = await _redis.GetAsync($"execution:{id}");
        if (!string.IsNullOrEmpty(cached))
        {
            var parsed = JsonSerializer.Deserialize<Execution>(cached, JsonOptions);
            if (parsed != null) return parsed;
        }

        var execution = await _db.Executions
            .AsNoTracking()
            .FirstOrDefaultAsync(e => e.Id == id && e.UserId == userId);

        if (execution == null) throw ExecutionNotFound(id);

        await _redis.SetAsync($"execution:{id}", JsonSerializer.Serialize(execution, JsonOptions), TimeSpan.FromMinutes(15));
        return execution;
    }

    public async Task<Execution> CreateExecutionAsync(string userId, string workflowId, string? status = null)
    {
        var workflowExists = await _db.Workflows
            .AsNoTracking()
            .AnyAsync(w => w.Id == workflowId && w.UserId == userId);

        if (!workflowExists)
        {
            throw new NotFoundError(
                $"Workflow with ID '{workflowId}' not found",
                "ExecutionService.createExecution",
                new[] { "The workflow does not exist or does not belong to the current user." },
                "Choose a workflow from the current workspace."
            );
        }

        var executionStatus = "QUEUED";
        if (!string.IsNullOrWhiteSpace(status))
        {
            var s = status.Trim().ToUpperInvariant();
            executionStatus = s == "SUCCESS" ? "SUCCEEDED" : s;
        }

        var now = DateTime.UtcNow;
        var execution = new Execution
        {
            Id = Guid.NewGuid().ToString(),
            UserId = userId,
            WorkflowId = workflowId,
            Status = executionStatus,
            UsedByTime = now,
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.Executions.Add(execution);
        await _db.SaveChangesAsync();

        await _redis.DelAsync($"executions:{userId}");
        return execution;
    }

    public async Task<Execution> UpdateExecutionAsync(string userId, string id, string? status)
    {
        await GetExecutionByIdAsync(userId, id);

        var execution = await _db.Executions.FirstOrDefaultAsync(e => e.Id == id);
        if (execution == null) throw ExecutionNotFound(id);

        if (status != null)
        {
            execution.Status = status;
        }
        execution.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();

        await _redis.DelAsync($"execution:{id}", $"executions:{userId}");
        return execution;
    }

    public async Task<Execution> DeleteExecutionAsync(string userId, string id)
    {
        await GetExecutionByIdAsync(userId, id);

        var execution = await _db.Executions.FirstOrDefaultAsync(e => e.Id == id);
        if (execution == null) throw ExecutionNotFound(id);

        _db.Executions.Remove(execution);
        await _db.SaveChangesAsync();

        await _redis.DelAsync($"execution:{id}", $"executions:{userId}");
        return execution;
    }
}
