using MyN8n.Backend.Utils;

namespace MyN8n.Backend.Middlewares;

public class RateLimiterMiddleware
{
    private readonly RequestDelegate _next;
    private readonly int _limit;
    private readonly int _windowSeconds;

    public RateLimiterMiddleware(RequestDelegate next, int limit = 100, int windowSeconds = 60)
    {
        _next = next;
        _limit = limit;
        _windowSeconds = windowSeconds;
    }

    public async Task InvokeAsync(HttpContext context, IRedisService redis)
    {
        if (!context.Request.Path.StartsWithSegments("/api", out var remainingPath))
        {
            await _next(context);
            return;
        }

        try
        {
            var user = context.Items["User"] as TokenPayload;
            var identifier = user?.Id
                ?? context.Connection.RemoteIpAddress?.ToString()
                ?? "anonymous";

            var path = remainingPath.HasValue ? remainingPath.Value : "/";
            var key = $"rate_limit:{identifier}:{context.Request.Method}:{path}";

            var count = await redis.IncrWithExpireAsync(key, TimeSpan.FromSeconds(_windowSeconds));
            if (count > _limit)
            {
                context.Response.StatusCode = 429;
                await context.Response.WriteAsJsonAsync(new { error = "Too many requests" });
                return;
            }

            context.Response.Headers["X-RateLimit-Limit"] = _limit.ToString();
            context.Response.Headers["X-RateLimit-Remaining"] = Math.Max(0, _limit - count).ToString();
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine($"Rate Limiter Error: {ex.Message}");
        }

        await _next(context);
    }
}
