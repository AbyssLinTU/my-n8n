using System.Globalization;
using System.Text.Json;
using System.Text.RegularExpressions;
using Npgsql;
using NpgsqlTypes;

namespace MyN8n.Backend.Services;

public sealed record PostgresStatement(string Sql, IReadOnlyList<NpgsqlParameter> Parameters);

public static class PostgresOperations
{
    public const string SelectAll = "select_all";
    public const string SelectByColumn = "select_by_column";
    public const string Count = "count";
    public const string Insert = "insert";
    public const string Update = "update";
    public const string Delete = "delete";
    public const string Raw = "raw";

    public static readonly IReadOnlyList<string> Operations = new[]
    {
        SelectAll, SelectByColumn, Count, Insert, Update, Delete, Raw
    };

    private const int RowLimit = 100;

    private static readonly Regex IdentifierPattern = new(@"^[A-Za-z_][A-Za-z0-9_]{0,62}$", RegexOptions.Compiled);

    public static string QuoteIdentifier(string? name)
    {
        var trimmed = name?.Trim() ?? string.Empty;
        if (!IdentifierPattern.IsMatch(trimmed))
        {
            throw new ArgumentException($"Invalid identifier '{name}'. Use letters, digits and underscores, starting with a letter or underscore.");
        }
        return "\"" + trimmed + "\"";
    }

    public static PostgresStatement Build(
        string? operation,
        string? table,
        string? column,
        string? value,
        JsonElement? data,
        string? rawSql)
    {
        var op = (operation ?? string.Empty).Trim().ToLowerInvariant();

        switch (op)
        {
            case Raw:
                if (string.IsNullOrWhiteSpace(rawSql))
                {
                    throw new ArgumentException("SQL query is empty.");
                }
                return new PostgresStatement(rawSql, Array.Empty<NpgsqlParameter>());

            case SelectAll:
                return new PostgresStatement(
                    $"SELECT * FROM {QuoteIdentifier(table)} LIMIT {RowLimit}",
                    Array.Empty<NpgsqlParameter>());

            case SelectByColumn:
                return new PostgresStatement(
                    $"SELECT * FROM {QuoteIdentifier(table)} WHERE {QuoteIdentifier(column)} = @value LIMIT {RowLimit}",
                    new[] { TextParameter("value", value) });

            case Count:
                return new PostgresStatement(
                    $"SELECT COUNT(*) AS count FROM {QuoteIdentifier(table)}",
                    Array.Empty<NpgsqlParameter>());

            case Insert:
            {
                var row = RequireObject(data, "insert");
                var columns = new List<string>();
                var placeholders = new List<string>();
                var parameters = new List<NpgsqlParameter>();
                foreach (var property in row.EnumerateObject())
                {
                    var index = parameters.Count;
                    columns.Add(QuoteIdentifier(property.Name));
                    placeholders.Add($"@p{index}");
                    parameters.Add(ToParameter($"p{index}", property.Value));
                }
                if (columns.Count == 0)
                {
                    throw new ArgumentException("Insert needs at least one field in the JSON payload.");
                }
                return new PostgresStatement(
                    $"INSERT INTO {QuoteIdentifier(table)} ({string.Join(", ", columns)}) VALUES ({string.Join(", ", placeholders)}) RETURNING *",
                    parameters);
            }

            case Update:
            {
                var row = RequireObject(data, "update");
                var assignments = new List<string>();
                var parameters = new List<NpgsqlParameter>();
                foreach (var property in row.EnumerateObject())
                {
                    var index = parameters.Count;
                    assignments.Add($"{QuoteIdentifier(property.Name)} = @p{index}");
                    parameters.Add(ToParameter($"p{index}", property.Value));
                }
                if (assignments.Count == 0)
                {
                    throw new ArgumentException("Update needs at least one field in the JSON payload.");
                }
                parameters.Add(TextParameter("key", value));
                return new PostgresStatement(
                    $"UPDATE {QuoteIdentifier(table)} SET {string.Join(", ", assignments)} WHERE {QuoteIdentifier(column)} = @key RETURNING *",
                    parameters);
            }

            case Delete:
                return new PostgresStatement(
                    $"DELETE FROM {QuoteIdentifier(table)} WHERE {QuoteIdentifier(column)} = @value RETURNING *",
                    new[] { TextParameter("value", value) });

            default:
                throw new ArgumentException(
                    $"Unknown operation '{operation}'. Expected one of: {string.Join(", ", Operations)}.");
        }
    }

    private static JsonElement RequireObject(JsonElement? data, string operation)
    {
        if (data is null || data.Value.ValueKind != JsonValueKind.Object)
        {
            throw new ArgumentException($"{operation} needs a JSON object with the row fields.");
        }
        return data.Value;
    }

    private static NpgsqlParameter TextParameter(string name, string? value) =>
        new(name, NpgsqlDbType.Unknown) { Value = (object?)value ?? DBNull.Value };

    private static NpgsqlParameter ToParameter(string name, JsonElement element)
    {
        object value = element.ValueKind switch
        {
            JsonValueKind.Null => DBNull.Value,
            JsonValueKind.String => element.GetString() ?? string.Empty,
            JsonValueKind.True => true,
            JsonValueKind.False => false,
            JsonValueKind.Number => element.TryGetInt64(out var l)
                ? l
                : element.GetDouble().ToString(CultureInfo.InvariantCulture),
            _ => element.GetRawText()
        };

        return value is string text
            ? new NpgsqlParameter(name, NpgsqlDbType.Unknown) { Value = text }
            : new NpgsqlParameter(name, value);
    }
}
