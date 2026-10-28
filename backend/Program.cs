using System.Text.Json;
using DotNetEnv;
using Microsoft.EntityFrameworkCore;
using MyN8n.Backend.Data;
using MyN8n.Backend.Middlewares;
using MyN8n.Backend.Services;
using MyN8n.Backend.Utils;
using Prometheus;

Env.Load();

var builder = WebApplication.CreateBuilder(args);

var port = Environment.GetEnvironmentVariable("PORT") ?? "4000";
builder.WebHost.UseUrls($"http://0.0.0.0:{port}");

builder.Services.Configure<Microsoft.AspNetCore.Mvc.ApiBehaviorOptions>(options =>
{
    options.SuppressModelStateInvalidFilter = true;
});

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
    });

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        var clientUrl = Environment.GetEnvironmentVariable("CLIENT_URL") ?? "http://localhost:3000";
        policy.WithOrigins(clientUrl)
              .AllowCredentials()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

builder.Services.AddDbContext<AppDbContext>(options =>
{
    options.UseNpgsql(ConfigHelper.GetPostgresConnectionString());
});

builder.Services.AddSingleton<IRedisService, RedisService>();
builder.Services.AddHttpClient();
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<WorkflowService>();
builder.Services.AddScoped<CredentialsService>();
builder.Services.AddScoped<ExecutionService>();
builder.Services.AddScoped<NodeExecutionService>();
builder.Services.AddScoped<UserService>();
builder.Services.AddSingleton<BackupService>();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    try
    {
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await db.Database.EnsureCreatedAsync();
    }
    catch (Exception ex)
    {
        Console.Error.WriteLine($"Database initialization warning: {ex.Message}");
    }
}

app.Lifetime.ApplicationStopping.Register(() =>
{
    try
    {
        var backupService = app.Services.GetRequiredService<BackupService>();
        backupService.CreateDatabaseBackupAsync().GetAwaiter().GetResult();
    }
    catch (Exception ex)
    {
        Console.Error.WriteLine($"Shutdown backup error: {ex.Message}");
    }
});

app.UseCors();
app.UseMiddleware<ErrorHandlerMiddleware>();
app.UseMiddleware<CustomMetricsMiddleware>();
app.UseMiddleware<JwtDecodeMiddleware>();
app.UseMiddleware<RateLimiterMiddleware>(100, 60);

app.MapMetrics("/metrics");
app.MapControllers();

app.Run();
