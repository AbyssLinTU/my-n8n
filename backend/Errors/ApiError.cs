namespace MyN8n.Backend.Errors;

public class ApiError : Exception
{
    public int StatusCode { get; }
    public string Origin { get; }
    public string[] PotentialCauses { get; }
    public string Suggestion { get; }
    public object? Details { get; }
    public string Timestamp { get; }
    public string ErrorName { get; }

    public ApiError(
        string message,
        int statusCode = 500,
        string origin = "Unknown",
        string[]? potentialCauses = null,
        string suggestion = "Check server logs or contact administrator.",
        object? details = null,
        string? errorName = null)
        : base(message)
    {
        StatusCode = statusCode;
        Origin = origin;
        PotentialCauses = potentialCauses ?? new[] { "An unexpected server error occurred." };
        Suggestion = suggestion;
        Details = details;
        Timestamp = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ss.fffZ");
        ErrorName = errorName ?? GetType().Name;
    }
}

public class NotFoundError : ApiError
{
    public NotFoundError(
        string message = "Resource not found",
        string origin = "Unknown",
        string[]? potentialCauses = null,
        string suggestion = "Verify the ID parameter in your request.")
        : base(
            message,
            404,
            origin,
            potentialCauses ?? new[] { "The requested resource ID does not exist in the database." },
            suggestion,
            null,
            "NotFoundError")
    {
    }
}

public class BadRequestError : ApiError
{
    public BadRequestError(
        string message = "Bad request",
        string origin = "Unknown",
        string[]? potentialCauses = null,
        string suggestion = "Check the request payload format and schema fields.")
        : base(
            message,
            400,
            origin,
            potentialCauses ?? new[] { "Invalid or missing request body parameters." },
            suggestion,
            null,
            "BadRequestError")
    {
    }
}

public class InternalServerError : ApiError
{
    public InternalServerError(
        string message = "Internal server error",
        string origin = "Unknown",
        string[]? potentialCauses = null,
        string suggestion = "Check server console logs for full stack trace.")
        : base(
            message,
            500,
            origin,
            potentialCauses ?? new[] { "Unexpected exception or unhandled error." },
            suggestion,
            null,
            "InternalServerError")
    {
    }
}

public class DatabaseError : ApiError
{
    public DatabaseError(
        string message = "Database operation failed",
        string origin = "Database",
        string[]? potentialCauses = null,
        string suggestion = "Ensure PostgreSQL server is running and DATABASE_URL is correctly configured.")
        : base(
            message,
            500,
            origin,
            potentialCauses ?? new[] { "Database server unreachable", "Constraint violation", "Invalid schema query" },
            suggestion,
            null,
            "DatabaseError")
    {
    }
}

public class UnauthorizedError : ApiError
{
    public UnauthorizedError(
        string message = "Unauthorized",
        string origin = "Auth",
        string[]? potentialCauses = null,
        string suggestion = "Please log in or refresh your token to receive a valid access token.")
        : base(
            message,
            401,
            origin,
            potentialCauses ?? new[] { "Missing or invalid access token." },
            suggestion,
            null,
            "UnauthorizedError")
    {
    }
}
