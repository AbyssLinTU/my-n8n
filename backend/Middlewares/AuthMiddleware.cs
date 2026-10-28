using Microsoft.AspNetCore.Mvc.Filters;
using MyN8n.Backend.Errors;
using MyN8n.Backend.Utils;

namespace MyN8n.Backend.Middlewares;

[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
public class RequireAuthAttribute : Attribute, IAuthorizationFilter
{
    public void OnAuthorization(AuthorizationFilterContext context)
    {
        var httpContext = context.HttpContext;
        if (httpContext.Items["User"] is TokenPayload)
        {
            return;
        }

        var token = ExtractToken(httpContext);
        if (string.IsNullOrEmpty(token))
        {
            throw new UnauthorizedError(
                "Access token is missing or invalid",
                "authHandler",
                new[] { "Missing access-token cookie or Authorization header." },
                "Sign in again to create a valid session."
            );
        }

        try
        {
            var payload = TokenHelper.VerifyAccessToken(token, out _);
            httpContext.Items["User"] = payload;
        }
        catch (Exception)
        {
            TokenHelper.VerifyAccessTokenWithException(token);
        }
    }

    public static string? ExtractToken(HttpContext httpContext)
    {
        var authHeader = httpContext.Request.Headers.Authorization.FirstOrDefault();
        var bearerToken = !string.IsNullOrEmpty(authHeader) && authHeader.StartsWith("Bearer ")
            ? authHeader.Substring("Bearer ".Length).Trim()
            : null;

        var cookieToken = httpContext.Request.Cookies["accessToken"];
        return !string.IsNullOrEmpty(bearerToken) ? bearerToken : cookieToken;
    }
}

public class JwtDecodeMiddleware
{
    private readonly RequestDelegate _next;

    public JwtDecodeMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var token = RequireAuthAttribute.ExtractToken(context);
        if (!string.IsNullOrEmpty(token))
        {
            try
            {
                var payload = TokenHelper.VerifyAccessToken(token, out _);
                context.Items["User"] = payload;
            }
            catch
            {
            }
        }

        await _next(context);
    }
}
