using System.Text.Json;
using MyN8n.Backend.Data;
using MyN8n.Backend.DTOs;
using MyN8n.Backend.Services;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace MyN8n.Backend.Tests;

public class PostgresNodeIntegrationTests
{
    private static readonly string? Url = Environment.GetEnvironmentVariable("TEST_POSTGRES_URL");

    private static NodeExecutionService Create()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>().Options;
        return new NodeExecutionService(new StubHttpClientFactory(), new AppDbContext(options));
    }

    private static NodeStepExecuteDto Step(
        string? method = null,
        string? code = null,
        string? table = null,
        string? column = null,
        string? value = null,
        string? payload = null) =>
        new(
            Category: "postgres",
            Url: Url,
            ApiKey: null,
            Prompt: null,
            Code: code,
            Payload: payload,
            Method: method,
            InputContext: null,
            GlobalNodes: null,
            Table: table,
            Column: column,
            Value: value);

    [SkippableFact]
    public async Task FullCrud_RunsAgainstLocalDatabase()
    {
        Skip.If(string.IsNullOrWhiteSpace(Url), "Set TEST_POSTGRES_URL to run against a real PostgreSQL database.");

        var table = "n8n_node_test_" + Guid.NewGuid().ToString("N")[..8];
        var service = Create();

        try
        {
            var (createStatus, createResult) = await service.ExecuteStepAsync(
                Step(method: "raw", code: $"CREATE TABLE \"{table}\" (id serial PRIMARY KEY, name text, qty int)"));
            Assert.Equal(200, createStatus);

            var (insStatus, insResult) = await service.ExecuteStepAsync(
                Step(method: "insert", table: table, payload: "{\"name\":\"apple\",\"qty\":2}"));
            Assert.Equal(200, insStatus);
            Assert.Contains("apple", JsonSerializer.Serialize(insResult));

            var (selStatus, selResult) = await service.ExecuteStepAsync(
                Step(method: "select_by_column", table: table, column: "name", value: "apple"));
            Assert.Equal(200, selStatus);
            Assert.Contains("\"rowCount\":1", JsonSerializer.Serialize(selResult));

            var (updStatus, updResult) = await service.ExecuteStepAsync(
                Step(method: "update", table: table, column: "name", value: "apple", payload: "{\"qty\":5}"));
            Assert.Equal(200, updStatus);
            Assert.Contains("\"rowCount\":1", JsonSerializer.Serialize(updResult));

            var (cntStatus, cntResult) = await service.ExecuteStepAsync(Step(method: "count", table: table));
            Assert.Equal(200, cntStatus);
            Assert.Contains("\"count\":1", JsonSerializer.Serialize(cntResult));

            var (delStatus, delResult) = await service.ExecuteStepAsync(
                Step(method: "delete", table: table, column: "name", value: "apple"));
            Assert.Equal(200, delStatus);
            Assert.Contains("\"rowCount\":1", JsonSerializer.Serialize(delResult));
        }
        finally
        {
            await service.ExecuteStepAsync(Step(method: "raw", code: $"DROP TABLE IF EXISTS \"{table}\""));
        }
    }

    [SkippableFact]
    public async Task MissingConnectionString_ReturnsBadRequest()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>().Options;
        var service = new NodeExecutionService(new StubHttpClientFactory(), new AppDbContext(options));
        var dto = new NodeStepExecuteDto("postgres", null, null, null, null, null, "select_all", null) { Table = "users" };

        var (status, _) = await service.ExecuteStepAsync(dto);

        Assert.Equal(400, status);
    }

    [SkippableFact]
    public async Task UnreachableDatabase_ReturnsServerError()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>().Options;
        var service = new NodeExecutionService(new StubHttpClientFactory(), new AppDbContext(options));
        var dto = new NodeStepExecuteDto("postgres", "postgresql://u:p@127.0.0.1:1/none", null, null, null, null, "count", null)
        {
            Table = "users"
        };

        var (status, _) = await service.ExecuteStepAsync(dto);

        Assert.Equal(500, status);
    }
}
