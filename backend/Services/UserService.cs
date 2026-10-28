using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using MyN8n.Backend.Data;
using MyN8n.Backend.DTOs;
using MyN8n.Backend.Errors;
using MyN8n.Backend.Utils;

namespace MyN8n.Backend.Services;

public class UserService
{
    private readonly AppDbContext _db;
    private readonly IRedisService _redis;
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public UserService(AppDbContext db, IRedisService redis)
    {
        _db = db;
        _redis = redis;
    }

    private static NotFoundError UserNotFound() => new(
        "User not found",
        "UserService",
        new[] { "The user does not exist or is not the current user." },
        "Sign in again or use the current user profile endpoint."
    );

    public async Task<PublicUserDto> GetUserByIdAsync(string requesterId, string id)
    {
        if (requesterId != id) throw UserNotFound();

        var cached = await _redis.GetAsync($"user:{id}");
        if (!string.IsNullOrEmpty(cached))
        {
            var parsed = JsonSerializer.Deserialize<PublicUserDto>(cached, JsonOptions);
            if (parsed != null) return parsed;
        }

        var user = await _db.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Id == id);

        if (user == null) throw UserNotFound();

        var dto = new PublicUserDto(
            user.Id,
            user.Email,
            user.Name,
            user.Role,
            user.CreatedAt,
            user.UpdatedAt
        );

        await _redis.SetAsync($"user:{id}", JsonSerializer.Serialize(dto, JsonOptions), TimeSpan.FromMinutes(15));
        return dto;
    }

    public async Task<PublicUserDto> UpdateUserAsync(string requesterId, string id, bool hasName, string? name)
    {
        await GetUserByIdAsync(requesterId, id);

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == id);
        if (user == null) throw UserNotFound();

        if (hasName)
        {
            user.Name = name;
        }
        user.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();

        var dto = new PublicUserDto(
            user.Id,
            user.Email,
            user.Name,
            user.Role,
            user.CreatedAt,
            user.UpdatedAt
        );

        await _redis.DelAsync($"user:{id}");
        await _redis.SetAsync($"user:{id}", JsonSerializer.Serialize(dto, JsonOptions), TimeSpan.FromMinutes(15));
        return dto;
    }

    public async Task<PublicUserDto> DeleteUserAsync(string requesterId, string id)
    {
        await GetUserByIdAsync(requesterId, id);

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == id);
        if (user == null) throw UserNotFound();

        var dto = new PublicUserDto(
            user.Id,
            user.Email,
            user.Name,
            user.Role,
            user.CreatedAt,
            user.UpdatedAt
        );

        _db.Users.Remove(user);
        await _db.SaveChangesAsync();

        await _redis.DelAsync($"user:{id}");
        return dto;
    }
}
