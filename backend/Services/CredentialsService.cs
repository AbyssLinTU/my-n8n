using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using MyN8n.Backend.Data;
using MyN8n.Backend.DTOs;
using MyN8n.Backend.Errors;
using MyN8n.Backend.Models;
using MyN8n.Backend.Utils;

namespace MyN8n.Backend.Services;

public class CredentialsService
{
    private readonly AppDbContext _db;
    private readonly IRedisService _redis;
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public CredentialsService(AppDbContext db, IRedisService redis)
    {
        _db = db;
        _redis = redis;
    }

    private static NotFoundError CredentialNotFound(string id) => new(
        $"Credential with ID '{id}' not found",
        "CredentialsService",
        new[] { "The credential does not exist or does not belong to the current user." },
        "Use a credential from the current workspace."
    );

    private static PublicCredentialDto ToPublicCredential(Credential credential)
    {
        string type = "generic";
        string provider = "Credential";

        if (credential.Content.ValueKind == JsonValueKind.Object)
        {
            if (credential.Content.TryGetProperty("type", out var tProp) && tProp.ValueKind == JsonValueKind.String)
            {
                type = tProp.GetString() ?? "generic";
            }
            if (credential.Content.TryGetProperty("provider", out var pProp) && pProp.ValueKind == JsonValueKind.String)
            {
                provider = pProp.GetString() ?? "Credential";
            }
        }

        return new PublicCredentialDto(
            credential.Id,
            credential.UserId,
            credential.Name,
            new PublicCredentialContentDto(type, provider),
            credential.CreatedAt,
            credential.UpdatedAt
        );
    }

    public async Task<List<PublicCredentialDto>> GetAllCredentialsAsync(string userId)
    {
        var cached = await _redis.GetAsync($"credentials:{userId}");
        if (!string.IsNullOrEmpty(cached))
        {
            var parsed = JsonSerializer.Deserialize<List<PublicCredentialDto>>(cached, JsonOptions);
            if (parsed != null) return parsed;
        }

        var credentials = await _db.Credentials
            .AsNoTracking()
            .Where(c => c.UserId == userId)
            .OrderByDescending(c => c.UpdatedAt)
            .ToListAsync();

        var result = credentials.Select(ToPublicCredential).ToList();
        await _redis.SetAsync($"credentials:{userId}", JsonSerializer.Serialize(result, JsonOptions), TimeSpan.FromMinutes(15));
        return result;
    }

    public async Task<List<PublicCredentialDto>> GetCredentialsByUserIdAsync(string requesterId, string userId)
    {
        if (requesterId != userId) return new List<PublicCredentialDto>();
        return await GetAllCredentialsAsync(requesterId);
    }

    public async Task<PublicCredentialDto> GetCredentialByIdAsync(string userId, string id)
    {
        var cached = await _redis.GetAsync($"credential:{id}");
        if (!string.IsNullOrEmpty(cached))
        {
            var parsed = JsonSerializer.Deserialize<PublicCredentialDto>(cached, JsonOptions);
            if (parsed != null) return parsed;
        }

        var credential = await _db.Credentials
            .AsNoTracking()
            .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);

        if (credential == null) throw CredentialNotFound(id);

        var result = ToPublicCredential(credential);
        await _redis.SetAsync($"credential:{id}", JsonSerializer.Serialize(result, JsonOptions), TimeSpan.FromMinutes(15));
        return result;
    }

    public async Task<PublicCredentialDto> CreateCredentialAsync(string userId, string name, JsonElement content)
    {
        var now = DateTime.UtcNow;
        var credential = new Credential
        {
            Id = Guid.NewGuid().ToString(),
            UserId = userId,
            Name = name,
            Content = content.Clone(),
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.Credentials.Add(credential);
        await _db.SaveChangesAsync();

        await _redis.DelAsync($"credentials:{userId}");
        return ToPublicCredential(credential);
    }

    public async Task<PublicCredentialDto> UpdateCredentialAsync(string userId, string id, string? name, JsonElement? content)
    {
        await GetCredentialByIdAsync(userId, id);

        var credential = await _db.Credentials.FirstOrDefaultAsync(c => c.Id == id);
        if (credential == null) throw CredentialNotFound(id);

        if (name != null)
        {
            credential.Name = name;
        }
        if (content != null)
        {
            credential.Content = content.Value.Clone();
        }
        credential.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();

        await _redis.DelAsync($"credential:{id}", $"credentials:{userId}");
        return ToPublicCredential(credential);
    }

    public async Task<PublicCredentialDto> DeleteCredentialAsync(string userId, string id)
    {
        await GetCredentialByIdAsync(userId, id);

        var credential = await _db.Credentials.FirstOrDefaultAsync(c => c.Id == id);
        if (credential == null) throw CredentialNotFound(id);

        _db.Credentials.Remove(credential);
        await _db.SaveChangesAsync();

        await _redis.DelAsync($"credential:{id}", $"credentials:{userId}");
        return ToPublicCredential(credential);
    }
}
