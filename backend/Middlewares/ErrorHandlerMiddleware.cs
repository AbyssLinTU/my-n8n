using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;
using MyN8n.Backend.Errors;
using Npgsql;

namespace MyN8n.Backend.Middlewares;

public class ErrorHandlerMiddleware
{
    private readonly RequestDelegate _next;
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
    };

    public ErrorHandlerMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private static async Task HandleExceptionAsync(HttpContext context, Exception err)
    {
        ApiError apiError;

        if (err is ApiError customErr)
        {
            apiError = customErr;
        }
        else if (err is JsonException jsonEx)
        {
            apiError = new BadRequestError(
                "Request validation failed",
                context.Request.Path,
                new[] { $"body: {jsonEx.Message}" },
                "Correct the request body and try again."
            );
        }
        else if (err is DbUpdateException dbUpdateEx && dbUpdateEx.InnerException is PostgresException pgEx)
        {
            if (pgEx.SqlState == "23505")
            {
                apiError = new ApiError(
                    "Unique constraint violation",
                    400,
                    "Database (Prisma P2002)",
                    new[] { "A record with this unique field (e.g. email) already exists." },
                    "Use a unique value for the restricted field.",
                    new { prismaCode = "P2002", meta = new { target = pgEx.ConstraintName } },
                    "ApiError"
                );
            }
            else
            {
                apiError = new DatabaseError(
                    $"Database request error ({pgEx.SqlState})",
                    $"Database ({pgEx.SqlState})",
                    new[] { pgEx.MessageText },
                    "Check database schema constraints and input data format."
                );
            }
        }
        else if (err is NpgsqlException)
        {
            apiError = new DatabaseError(
                "Unable to connect to database server",
                "Database (Initialization)",
                new[]
                {
                    "Database server (PostgreSQL) is not running on configured host/port.",
                    "Invalid DATABASE_URL environment variable.",
                    "Network connection issues."
                },
                "Ensure your PostgreSQL database is running and check .env DATABASE_URL."
            );
        }
        else
        {
            apiError = new ApiError(
                string.IsNullOrEmpty(err.Message) ? "An unexpected error occurred" : err.Message,
                500,
                context.Request.Path.HasValue ? context.Request.Path.Value! : "Unknown Route",
                new[] { "Unhandled exception in route handler or service." },
                "Inspect application stack trace and server logs for details."
            );
        }

        Console.Error.WriteLine($"[{apiError.Timestamp}] Error [{apiError.Origin}]: {apiError.Message}");
        var env = Environment.GetEnvironmentVariable("NODE_ENV") ?? "development";
        if (env != "production" && !string.IsNullOrEmpty(err.StackTrace))
        {
            Console.Error.WriteLine(err.StackTrace);
        }

        context.Response.StatusCode = apiError.StatusCode;
        context.Response.ContentType = "application/json";

        var responsePayload = new
        {
            error = new
            {
                name = apiError.ErrorName,
                statusCode = apiError.StatusCode,
                message = apiError.Message,
                origin = apiError.Origin,
                potentialCauses = apiError.PotentialCauses,
                suggestion = apiError.Suggestion,
                timestamp = apiError.Timestamp,
                details = apiError.Details
            }
        };

        await context.Response.WriteAsync(JsonSerializer.Serialize(responsePayload, JsonOptions));
    }
}
