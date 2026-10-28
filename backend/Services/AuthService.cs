using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using MyN8n.Backend.Data;
using MyN8n.Backend.DTOs;
using MyN8n.Backend.Errors;
using MyN8n.Backend.Models;
using MyN8n.Backend.Utils;

namespace MyN8n.Backend.Services;

public class AuthService
{
    private readonly AppDbContext _db;
    private readonly IHttpClientFactory _httpClientFactory;

    public AuthService(AppDbContext db, IHttpClientFactory httpClientFactory)
    {
        _db = db;
        _httpClientFactory = httpClientFactory;
    }

    public async Task<(PublicUserDto User, string AccessToken, string RefreshToken)> RegisterAsync(
        string? email,
        string? password,
        string? name)
    {
        if (string.IsNullOrEmpty(email) || string.IsNullOrEmpty(password))
        {
            throw new BadRequestError(
                "Email and password are required",
                "AuthService.register",
                new[] { "Missing email or password field in payload." },
                "Provide both email and password in the request body."
            );
        }

        var existingUser = await _db.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (existingUser != null)
        {
            throw new BadRequestError(
                "User with this email already exists",
                "AuthService.register",
                new[] { "An account with this email address is already registered." },
                "Log in instead or use a different email address."
            );
        }

        var hashedPassword = BCrypt.Net.BCrypt.HashPassword(password, 10);
        var now = DateTime.UtcNow;
        var newUser = new User
        {
            Id = Guid.NewGuid().ToString(),
            Email = email,
            Password = hashedPassword,
            Name = string.IsNullOrEmpty(name) ? null : name,
            Role = "USER",
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.Users.Add(newUser);

        var payload = new TokenPayload(newUser.Id, newUser.Email, newUser.Role);
        var accessToken = TokenHelper.GenerateAccessToken(payload);
        var refreshToken = TokenHelper.GenerateRefreshToken(payload);

        _db.RefreshTokens.Add(new RefreshToken
        {
            Id = Guid.NewGuid().ToString(),
            UserId = newUser.Id,
            Token = refreshToken,
            CreatedAt = now,
            UpdatedAt = now
        });

        await _db.SaveChangesAsync();

        var publicUser = new PublicUserDto(
            newUser.Id,
            newUser.Email,
            newUser.Name,
            newUser.Role,
            newUser.CreatedAt,
            newUser.UpdatedAt
        );

        return (publicUser, accessToken, refreshToken);
    }

    public async Task<(PublicUserDto User, string AccessToken, string RefreshToken)> LoginAsync(
        string? email,
        string? password)
    {
        if (string.IsNullOrEmpty(email) || string.IsNullOrEmpty(password))
        {
            throw new BadRequestError(
                "Email and password are required",
                "AuthService.login",
                new[] { "Missing email or password in login request." },
                "Provide valid email and password parameters."
            );
        }

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (user == null)
        {
            throw new UnauthorizedError(
                "Invalid email or password",
                "AuthService.login",
                new[] { "User does not exist with the given email." },
                "Check credentials or register a new account."
            );
        }

        bool isMatch = false;
        if (!string.IsNullOrEmpty(user.Password))
        {
            try
            {
                isMatch = BCrypt.Net.BCrypt.Verify(password, user.Password);
            }
            catch
            {
                isMatch = false;
            }
        }

        if (!isMatch)
        {
            throw new UnauthorizedError(
                "Invalid email or password",
                "AuthService.login",
                new[] { "Incorrect password provided." },
                "Verify your password and try again."
            );
        }

        var payload = new TokenPayload(user.Id, user.Email, user.Role);
        var accessToken = TokenHelper.GenerateAccessToken(payload);
        var refreshToken = TokenHelper.GenerateRefreshToken(payload);

        var now = DateTime.UtcNow;
        _db.RefreshTokens.Add(new RefreshToken
        {
            Id = Guid.NewGuid().ToString(),
            UserId = user.Id,
            Token = refreshToken,
            CreatedAt = now,
            UpdatedAt = now
        });

        await _db.SaveChangesAsync();

        var publicUser = new PublicUserDto(
            user.Id,
            user.Email,
            user.Name,
            user.Role,
            user.CreatedAt,
            user.UpdatedAt
        );

        return (publicUser, accessToken, refreshToken);
    }

    public async Task<(string AccessToken, string RefreshToken)> RefreshAsync(string? refreshToken)
    {
        if (string.IsNullOrEmpty(refreshToken))
        {
            throw new UnauthorizedError(
                "Refresh token required",
                "AuthService.refresh",
                new[] { "No refresh token provided in cookies or request body." },
                "Include a valid refresh token cookie or JSON payload."
            );
        }

        try
        {
            TokenHelper.VerifyRefreshToken(refreshToken, out _);
        }
        catch
        {
            throw new UnauthorizedError(
                "Invalid or expired refresh token",
                "AuthService.refresh",
                new[] { "Refresh token expired or signature failed." },
                "Log in again to issue a new token pair."
            );
        }

        var tokenRecord = await _db.RefreshTokens
            .Include(rt => rt.User)
            .FirstOrDefaultAsync(rt => rt.Token == refreshToken);

        if (tokenRecord == null || tokenRecord.User == null)
        {
            throw new UnauthorizedError(
                "Refresh token not found or revoked",
                "AuthService.refresh",
                new[] { "The refresh token was revoked or deleted from database." },
                "Please authenticate again."
            );
        }

        _db.RefreshTokens.Remove(tokenRecord);

        var payload = new TokenPayload(tokenRecord.User.Id, tokenRecord.User.Email, tokenRecord.User.Role);
        var newAccessToken = TokenHelper.GenerateAccessToken(payload);
        var newRefreshToken = TokenHelper.GenerateRefreshToken(payload);

        var now = DateTime.UtcNow;
        _db.RefreshTokens.Add(new RefreshToken
        {
            Id = Guid.NewGuid().ToString(),
            UserId = tokenRecord.User.Id,
            Token = newRefreshToken,
            CreatedAt = now,
            UpdatedAt = now
        });

        await _db.SaveChangesAsync();

        return (newAccessToken, newRefreshToken);
    }

    public async Task LogoutAsync(string? refreshToken)
    {
        if (!string.IsNullOrEmpty(refreshToken))
        {
            var tokens = await _db.RefreshTokens.Where(rt => rt.Token == refreshToken).ToListAsync();
            if (tokens.Count > 0)
            {
                _db.RefreshTokens.RemoveRange(tokens);
                await _db.SaveChangesAsync();
            }
        }
    }

    public async Task<PublicUserDto> GetCurrentUserAsync(string? userId)
    {
        if (string.IsNullOrEmpty(userId))
        {
            throw new UnauthorizedError(
                "User ID not found in session",
                "AuthService.getCurrentUser",
                new[] { "Authentication payload missing user ID." },
                "Please authenticate with a valid access token."
            );
        }

        var user = await _db.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null)
        {
            throw new NotFoundError(
                "User not found",
                "AuthService.getCurrentUser",
                new[] { "User record associated with this token no longer exists." },
                "Please register or login again."
            );
        }

        return new PublicUserDto(
            user.Id,
            user.Email,
            user.Name,
            user.Role,
            user.CreatedAt,
            user.UpdatedAt
        );
    }

    public string GoogleAuthUrl()
    {
        return ConfigHelper.GenerateGoogleAuthUri();
    }

    public async Task<(PublicUserDto User, string AccessToken, string RefreshToken)> GoogleAuthCallbackAsync(string? code)
    {
        var tokenEndpoint = "https://oauth2.googleapis.com/token";
        var redirectUri = Environment.GetEnvironmentVariable("GOOGLE_REDIRECT_URI")
            ?? Environment.GetEnvironmentVariable("REDIRECT_URI")
            ?? "http://localhost:3000/auth/google";

        var formData = new Dictionary<string, string>
        {
            ["code"] = code ?? "",
            ["client_id"] = Environment.GetEnvironmentVariable("CLIENT_ID") ?? "",
            ["client_secret"] = Environment.GetEnvironmentVariable("CLIENT_SECRET") ?? "",
            ["redirect_uri"] = redirectUri,
            ["grant_type"] = "authorization_code"
        };

        var client = _httpClientFactory.CreateClient();
        var response = await client.PostAsync(tokenEndpoint, new FormUrlEncodedContent(formData));
        var responseText = await response.Content.ReadAsStringAsync();

        if (!response.IsSuccessStatusCode)
        {
            Console.Error.WriteLine($"[AuthService.googleAuthCallback] Google OAuth token exchange error: {responseText}");
            throw new BadRequestError(
                "Failed to exchange authorization code",
                "AuthService.googleAuthCallback",
                new[] { "Google API returned error." },
                responseText
            );
        }

        using var tokenDoc = JsonDocument.Parse(responseText);
        var googleAccessToken = tokenDoc.RootElement.TryGetProperty("access_token", out var atProp)
            ? atProp.GetString()
            : null;

        var userInfoRequest = new HttpRequestMessage(HttpMethod.Get, "https://www.googleapis.com/oauth2/v1/userinfo");
        userInfoRequest.Headers.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", googleAccessToken);

        var userInfoResponse = await client.SendAsync(userInfoRequest);
        if (!userInfoResponse.IsSuccessStatusCode)
        {
            throw new UnauthorizedError(
                "Failed to fetch user info from Google",
                "AuthService.googleAuthCallback",
                new[] { "Failed to fetch user profile after successful authentication." },
                "Google authentication may have been revoked or is incomplete."
            );
        }

        var userInfoText = await userInfoResponse.Content.ReadAsStringAsync();
        using var userDoc = JsonDocument.Parse(userInfoText);
        var googleEmail = userDoc.RootElement.GetProperty("email").GetString() ?? "";
        var googleName = userDoc.RootElement.TryGetProperty("name", out var nameProp) ? nameProp.GetString() : null;

        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == googleEmail);
        var now = DateTime.UtcNow;

        if (user == null)
        {
            user = new User
            {
                Id = Guid.NewGuid().ToString(),
                Email = googleEmail,
                Name = googleName,
                Role = "USER",
                Password = "",
                CreatedAt = now,
                UpdatedAt = now
            };
            _db.Users.Add(user);
        }

        var payload = new TokenPayload(user.Id, user.Email, user.Role);
        var accessToken = TokenHelper.GenerateAccessToken(payload);
        var refreshToken = TokenHelper.GenerateRefreshToken(payload);

        _db.RefreshTokens.Add(new RefreshToken
        {
            Id = Guid.NewGuid().ToString(),
            UserId = user.Id,
            Token = refreshToken,
            CreatedAt = now,
            UpdatedAt = now
        });

        await _db.SaveChangesAsync();

        var publicUser = new PublicUserDto(
            user.Id,
            user.Email,
            user.Name,
            user.Role,
            user.CreatedAt,
            user.UpdatedAt
        );

        return (publicUser, accessToken, refreshToken);
    }
}
