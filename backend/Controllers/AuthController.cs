using Microsoft.AspNetCore.Mvc;
using MyN8n.Backend.DTOs;
using MyN8n.Backend.Middlewares;
using MyN8n.Backend.Services;
using MyN8n.Backend.Utils;

namespace MyN8n.Backend.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AuthService _authService;

    public AuthController(AuthService authService)
    {
        _authService = authService;
    }

    private static CookieOptions GetSessionCookieOptions(TimeSpan? maxAge = null)
    {
        var isProd = Environment.GetEnvironmentVariable("NODE_ENV") == "production";
        return new CookieOptions
        {
            HttpOnly = true,
            Secure = isProd,
            SameSite = SameSiteMode.Lax,
            Path = "/",
            MaxAge = maxAge
        };
    }

    private void SetSessionCookies(string accessToken, string refreshToken)
    {
        Response.Cookies.Append("accessToken", accessToken, GetSessionCookieOptions(TimeSpan.FromMinutes(15)));
        Response.Cookies.Append("refreshToken", refreshToken, GetSessionCookieOptions(TimeSpan.FromDays(7)));
    }

    private void ClearSessionCookies()
    {
        var options = GetSessionCookieOptions();
        Response.Cookies.Delete("accessToken", options);
        Response.Cookies.Delete("refreshToken", options);
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterDto? body)
    {
        var (user, accessToken, refreshToken) = await _authService.RegisterAsync(body?.Email, body?.Password, body?.Name);
        SetSessionCookies(accessToken, refreshToken);

        return StatusCode(201, new
        {
            message = "User registered successfully",
            data = new
            {
                user,
                accessToken
            }
        });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto? body)
    {
        var (user, accessToken, refreshToken) = await _authService.LoginAsync(body?.Email, body?.Password);
        SetSessionCookies(accessToken, refreshToken);

        return Ok(new
        {
            message = "Logged in successfully",
            data = new
            {
                user,
                accessToken
            }
        });
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh([FromBody] RefreshDto? body)
    {
        var refreshToken = Request.Cookies["refreshToken"] ?? body?.RefreshToken;
        var (accessToken, newRefreshToken) = await _authService.RefreshAsync(refreshToken);
        SetSessionCookies(accessToken, newRefreshToken);

        return Ok(new
        {
            message = "Token refreshed successfully",
            data = new
            {
                accessToken
            }
        });
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout([FromBody] LogoutDto? body)
    {
        var refreshToken = Request.Cookies["refreshToken"] ?? body?.RefreshToken;
        await _authService.LogoutAsync(refreshToken);
        ClearSessionCookies();

        return Ok(new
        {
            message = "Logged out successfully"
        });
    }

    [HttpGet("me")]
    [RequireAuth]
    public async Task<IActionResult> Me()
    {
        var userPayload = HttpContext.Items["User"] as TokenPayload;
        if (userPayload == null || string.IsNullOrEmpty(userPayload.Id))
        {
            return Unauthorized(new { message = "Unauthorized" });
        }

        var user = await _authService.GetCurrentUserAsync(userPayload.Id);
        return Ok(new
        {
            data = user
        });
    }

    [HttpGet("google/url")]
    public IActionResult GoogleAuthUrl()
    {
        var uri = _authService.GoogleAuthUrl();
        return Redirect(uri);
    }

    [HttpGet("google/callback")]
    public async Task<IActionResult> GoogleAuthCallback([FromQuery] string? code)
    {
        var (user, accessToken, refreshToken) = await _authService.GoogleAuthCallbackAsync(code);
        SetSessionCookies(accessToken, refreshToken);

        return Ok(new
        {
            message = "Logged in successfully",
            data = new
            {
                user,
                accessToken
            }
        });
    }
}
