using System.IdentityModel.Tokens.Jwt;
using MyN8n.Backend.Errors;
using MyN8n.Backend.Utils;

namespace MyN8n.Backend.Tests;

public class TokenHelperTests
{
    private static readonly TokenPayload Payload = new("user-42", "alex@example.com", "USER");

    [Fact]
    public void AccessToken_RoundTrips_ThroughVerify()
    {
        var token = TokenHelper.GenerateAccessToken(Payload);

        var verified = TokenHelper.VerifyAccessToken(token, out var isExpired);

        Assert.False(isExpired);
        Assert.Equal(Payload, verified);
    }

    [Fact]
    public void RefreshToken_RoundTrips_ThroughVerify()
    {
        var token = TokenHelper.GenerateRefreshToken(Payload);

        var verified = TokenHelper.VerifyRefreshToken(token, out var isExpired);

        Assert.False(isExpired);
        Assert.Equal(Payload, verified);
    }

    [Fact]
    public void AccessToken_HasFifteenMinuteLifetime()
    {
        var token = new JwtSecurityTokenHandler().ReadJwtToken(TokenHelper.GenerateAccessToken(Payload));

        var lifetime = token.ValidTo - DateTime.UtcNow;

        Assert.InRange(lifetime.TotalMinutes, 14.5, 15.1);
    }

    [Fact]
    public void RefreshToken_HasSevenDayLifetime()
    {
        var token = new JwtSecurityTokenHandler().ReadJwtToken(TokenHelper.GenerateRefreshToken(Payload));

        var lifetime = token.ValidTo - DateTime.UtcNow;

        Assert.InRange(lifetime.TotalDays, 6.9, 7.1);
    }

    [Fact]
    public void VerifyAccessToken_Throws_WhenTokenTampered()
    {
        var token = TokenHelper.GenerateAccessToken(Payload);
        var tampered = token[..^4] + "AAAA";

        Assert.ThrowsAny<Exception>(() => TokenHelper.VerifyAccessToken(tampered, out _));
    }

    [Fact]
    public void VerifyAccessTokenWithException_Throws_UnauthorizedError_WhenTokenInvalid()
    {
        Assert.Throws<UnauthorizedError>(() => TokenHelper.VerifyAccessTokenWithException("not-a-jwt"));
    }

    [Fact]
    public void RefreshToken_IsRejected_AsAccessToken()
    {
        var refresh = TokenHelper.GenerateRefreshToken(Payload);

        Assert.ThrowsAny<Exception>(() => TokenHelper.VerifyAccessToken(refresh, out _));
    }
}
