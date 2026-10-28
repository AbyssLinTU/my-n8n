using System.Web;
using Amazon.Runtime;
using Amazon.S3;
using Npgsql;

namespace MyN8n.Backend.Utils;

public static class ConfigHelper
{
    public static string GetPostgresConnectionString(string? customUrl = null)
    {
        var dbUrl = customUrl
            ?? Environment.GetEnvironmentVariable("DATABASE_URL")
            ?? "postgresql://postgres:postgres@localhost:5433/mydb?schema=public";

        if (Uri.TryCreate(dbUrl, UriKind.Absolute, out var uri) &&
            (uri.Scheme == "postgresql" || uri.Scheme == "postgres"))
        {
            var userInfo = uri.UserInfo.Split(':', 2);
            var username = userInfo.Length > 0 ? Uri.UnescapeDataString(userInfo[0]) : "postgres";
            var password = userInfo.Length > 1 ? Uri.UnescapeDataString(userInfo[1]) : "";
            var database = uri.AbsolutePath.TrimStart('/');
            var port = uri.Port > 0 ? uri.Port : 5432;

            var builder = new NpgsqlConnectionStringBuilder
            {
                Host = uri.Host,
                Port = port,
                Username = username,
                Password = password,
                Database = database
            };

            var query = HttpUtility.ParseQueryString(uri.Query);
            var schema = query["schema"];
            if (!string.IsNullOrEmpty(schema))
            {
                builder.SearchPath = schema;
            }

            return builder.ToString();
        }

        return dbUrl;
    }

    public static string GenerateGoogleAuthUri(string baseUrl = "https://accounts.google.com/o/oauth2/v2/auth")
    {
        var clientId = Environment.GetEnvironmentVariable("CLIENT_ID") ?? "";
        var redirectUri = Environment.GetEnvironmentVariable("GOOGLE_REDIRECT_URI")
            ?? Environment.GetEnvironmentVariable("REDIRECT_URI")
            ?? "http://localhost:3000/auth/google";

        var query = HttpUtility.ParseQueryString(string.Empty);
        query["client_id"] = clientId;
        query["response_type"] = "code";
        query["redirect_uri"] = redirectUri;
        query["scope"] = "openid email profile";

        return $"{baseUrl}?{query}";
    }

    public static IAmazonS3 CreateS3Client()
    {
        var accountId = Environment.GetEnvironmentVariable("R2_ACCOUNT_ID") ?? "";
        var accessKey = Environment.GetEnvironmentVariable("R2_ACCESS_KEY_ID") ?? "";
        var secretKey = Environment.GetEnvironmentVariable("R2_SECRET_ACCESS_KEY") ?? "";

        var credentials = new BasicAWSCredentials(accessKey, secretKey);
        var config = new AmazonS3Config
        {
            ServiceURL = $"https://{accountId}.r2.cloudflarestorage.com",
            ForcePathStyle = true,
            AuthenticationRegion = "auto"
        };

        return new AmazonS3Client(credentials, config);
    }
}
