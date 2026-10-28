using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;

namespace MyN8n.Backend.Utils;

public record TokenPayload(string Id, string Email, string Role);

public static class TokenHelper
{
    private static SymmetricSecurityKey GetSymmetricKey(string secret)
    {
        var bytes = Encoding.UTF8.GetBytes(secret);
        if (bytes.Length < 32)
        {
            var padded = new byte[32];
            Array.Copy(bytes, padded, bytes.Length);
            return new SymmetricSecurityKey(padded);
        }
        return new SymmetricSecurityKey(bytes);
    }

    public static string GenerateAccessToken(TokenPayload payload)
    {
        var secret = Environment.GetEnvironmentVariable("ACCESS_TOKEN")
            ?? Environment.GetEnvironmentVariable("JWT_SECRET")
            ?? "access_secret";

        return CreateJwt(payload, secret, TimeSpan.FromMinutes(15));
    }

    public static string GenerateRefreshToken(TokenPayload payload)
    {
        var secret = Environment.GetEnvironmentVariable("REFRESH_TOKEN")
            ?? Environment.GetEnvironmentVariable("JWT_REFRESH_SECRET")
            ?? "refresh_secret";

        return CreateJwt(payload, secret, TimeSpan.FromDays(7));
    }

    private static string CreateJwt(TokenPayload payload, string secret, TimeSpan lifetime)
    {
        var key = GetSymmetricKey(secret);
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim("id", payload.Id),
            new Claim("email", payload.Email),
            new Claim("role", payload.Role),
            new Claim("jti", Guid.NewGuid().ToString())
        };

        var token = new JwtSecurityToken(
            claims: claims,
            expires: DateTime.UtcNow.Add(lifetime),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    public static TokenPayload VerifyAccessToken(string token, out bool isExpired)
    {
        isExpired = false;
        var secret = Environment.GetEnvironmentVariable("ACCESS_TOKEN")
            ?? Environment.GetEnvironmentVariable("JWT_SECRET")
            ?? "access_secret";

        return VerifyToken(token, secret, out isExpired);
    }

    public static TokenPayload VerifyRefreshToken(string token, out bool isExpired)
    {
        isExpired = false;
        var secret = Environment.GetEnvironmentVariable("REFRESH_TOKEN")
            ?? Environment.GetEnvironmentVariable("JWT_REFRESH_SECRET")
            ?? "refresh_secret";

        return VerifyToken(token, secret, out isExpired);
    }

    private static TokenPayload VerifyToken(string token, string secret, out bool isExpired)
    {
        isExpired = false;
        var handler = new JwtSecurityTokenHandler();
        var key = GetSymmetricKey(secret);

        try
        {
            var principal = handler.ValidateToken(token, new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = key,
                ValidateIssuer = false,
                ValidateAudience = false,
                ClockSkew = TimeSpan.Zero
            }, out _);

            var id = principal.FindFirst("id")?.Value ?? principal.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? string.Empty;
            var email = principal.FindFirst("email")?.Value ?? principal.FindFirst(ClaimTypes.Email)?.Value ?? string.Empty;
            var role = principal.FindFirst("role")?.Value ?? principal.FindFirst(ClaimTypes.Role)?.Value ?? "USER";

            return new TokenPayload(id, email, role);
        }
        catch (SecurityTokenExpiredException)
        {
            isExpired = true;
            throw;
        }
    }

    public static TokenPayload VerifyAccessTokenWithException(string token)
    {
        try
        {
            return VerifyAccessToken(token, out _);
        }
        catch (SecurityTokenExpiredException)
        {
            throw new Errors.UnauthorizedError(
                "Access token has expired",
                "authHandler",
                new[] { "The provided JWT token has passed its expiration time." },
                "Use the /api/auth/refresh endpoint to obtain a new access token."
            );
        }
        catch
        {
            throw new Errors.UnauthorizedError(
                "Invalid access token",
                "authHandler",
                new[] { "Token signature or payload structure is invalid." },
                "Re-authenticate or refresh your token."
            );
        }
    }
}
