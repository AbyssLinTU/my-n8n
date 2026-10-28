using StackExchange.Redis;

namespace MyN8n.Backend.Utils;

public interface IRedisService
{
    Task<string?> GetAsync(string key);
    Task SetAsync(string key, string value, TimeSpan expiry);
    Task DelAsync(params string[] keys);
    Task<long> IncrWithExpireAsync(string key, TimeSpan window);
}

public class RedisService : IRedisService, IDisposable
{
    private readonly ConnectionMultiplexer? _redis;
    private readonly IDatabase? _db;

    public RedisService()
    {
        var redisUrl = Environment.GetEnvironmentVariable("REDIS_URL") ?? "redis://localhost:6379";
        var configString = ParseRedisUrl(redisUrl);
        try
        {
            var options = ConfigurationOptions.Parse(configString);
            options.AbortOnConnectFail = false;
            options.ConnectTimeout = 2000;
            _redis = ConnectionMultiplexer.Connect(options);
            _db = _redis.GetDatabase();
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine($"Redis connection warning: {ex.Message}");
        }
    }

    private static string ParseRedisUrl(string url)
    {
        if (Uri.TryCreate(url, UriKind.Absolute, out var uri) && (uri.Scheme == "redis" || uri.Scheme == "rediss"))
        {
            var host = uri.Host;
            var port = uri.Port > 0 ? uri.Port : 6379;
            var result = $"{host}:{port}";
            if (!string.IsNullOrEmpty(uri.UserInfo))
            {
                var parts = uri.UserInfo.Split(':', 2);
                if (parts.Length == 2)
                {
                    result += $",password={parts[1]}";
                }
                else
                {
                    result += $",password={parts[0]}";
                }
            }
            if (uri.Scheme == "rediss")
            {
                result += ",ssl=true";
            }
            return result;
        }
        return url;
    }

    public async Task<string?> GetAsync(string key)
    {
        if (_db == null) return null;
        try
        {
            var val = await _db.StringGetAsync(key);
            return val.HasValue ? val.ToString() : null;
        }
        catch
        {
            return null;
        }
    }

    public async Task SetAsync(string key, string value, TimeSpan expiry)
    {
        if (_db == null) return;
        try
        {
            await _db.StringSetAsync(key, value, expiry);
        }
        catch
        {
        }
    }

    public async Task DelAsync(params string[] keys)
    {
        if (_db == null || keys.Length == 0) return;
        try
        {
            var redisKeys = keys.Select(k => (RedisKey)k).ToArray();
            await _db.KeyDeleteAsync(redisKeys);
        }
        catch
        {
        }
    }

    public async Task<long> IncrWithExpireAsync(string key, TimeSpan window)
    {
        if (_db == null) return 1;
        var count = await _db.StringIncrementAsync(key);
        if (count == 1)
        {
            await _db.KeyExpireAsync(key, window);
        }
        return count;
    }

    public void Dispose()
    {
        _redis?.Dispose();
    }
}
