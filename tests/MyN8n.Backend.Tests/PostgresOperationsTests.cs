using System.Text.Json;
using MyN8n.Backend.Services;

namespace MyN8n.Backend.Tests;

public class PostgresOperationsTests
{
    private static JsonElement Json(string raw) => JsonSerializer.Deserialize<JsonElement>(raw);

    [Fact]
    public void SelectAll_BuildsQuotedTableQuery()
    {
        var s = PostgresOperations.Build("select_all", "users", null, null, null, null);

        Assert.Equal("SELECT * FROM \"users\" LIMIT 100", s.Sql);
        Assert.Empty(s.Parameters);
    }

    [Fact]
    public void SelectByColumn_UsesParameterForValue()
    {
        var s = PostgresOperations.Build("select_by_column", "users", "email", "a@b.c", null, null);

        Assert.Equal("SELECT * FROM \"users\" WHERE \"email\" = @value LIMIT 100", s.Sql);
        Assert.Single(s.Parameters);
        Assert.Equal("a@b.c", s.Parameters[0].Value);
    }

    [Fact]
    public void Count_BuildsCountQuery()
    {
        var s = PostgresOperations.Build("count", "users", null, null, null, null);

        Assert.Equal("SELECT COUNT(*) AS count FROM \"users\"", s.Sql);
    }

    [Fact]
    public void Insert_BuildsColumnsAndParameters()
    {
        var s = PostgresOperations.Build("insert", "users", null, null, Json("{\"name\":\"Ann\",\"age\":30}"), null);

        Assert.Equal("INSERT INTO \"users\" (\"name\", \"age\") VALUES (@p0, @p1) RETURNING *", s.Sql);
        Assert.Equal(2, s.Parameters.Count);
        Assert.Equal("Ann", s.Parameters[0].Value);
        Assert.Equal(30L, s.Parameters[1].Value);
    }

    [Fact]
    public void Update_SetsFieldsAndFiltersByKey()
    {
        var s = PostgresOperations.Build("update", "users", "id", "7", Json("{\"name\":\"Bo\"}"), null);

        Assert.Equal("UPDATE \"users\" SET \"name\" = @p0 WHERE \"id\" = @key RETURNING *", s.Sql);
        Assert.Equal("7", s.Parameters[1].Value);
    }

    [Fact]
    public void Delete_FiltersByColumnValue()
    {
        var s = PostgresOperations.Build("delete", "users", "id", "7", null, null);

        Assert.Equal("DELETE FROM \"users\" WHERE \"id\" = @value RETURNING *", s.Sql);
    }

    [Fact]
    public void Raw_PassesSqlThrough()
    {
        var s = PostgresOperations.Build("raw", null, null, null, null, "SELECT 1");

        Assert.Equal("SELECT 1", s.Sql);
    }

    [Theory]
    [InlineData("users; DROP TABLE users")]
    [InlineData("users\"")]
    [InlineData("1users")]
    [InlineData("")]
    public void InvalidTableName_IsRejected(string table)
    {
        Assert.Throws<ArgumentException>(() => PostgresOperations.Build("select_all", table, null, null, null, null));
    }

    [Fact]
    public void Insert_WithoutObject_IsRejected()
    {
        Assert.Throws<ArgumentException>(() => PostgresOperations.Build("insert", "users", null, null, Json("[1,2]"), null));
    }

    [Fact]
    public void UnknownOperation_IsRejected()
    {
        Assert.Throws<ArgumentException>(() => PostgresOperations.Build("truncate", "users", null, null, null, null));
    }

    [Fact]
    public void EmptyRaw_IsRejected()
    {
        Assert.Throws<ArgumentException>(() => PostgresOperations.Build("raw", null, null, null, null, "  "));
    }
}
