using System.Diagnostics;
using Prometheus;

namespace MyN8n.Backend.Middlewares;

public class CustomMetricsMiddleware
{
    private readonly RequestDelegate _next;

    private static readonly Histogram HttpRequestDurationSeconds = Metrics.CreateHistogram(
        "myn8n_http_request_duration_seconds",
        "Duration of HTTP requests in seconds",
        new HistogramConfiguration
        {
            LabelNames = new[] { "method", "route", "status_code" },
            Buckets = new[] { 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5 }
        }
    );

    public CustomMetricsMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var sw = Stopwatch.StartNew();

        context.Response.OnStarting(() =>
        {
            sw.Stop();
            var route = context.GetEndpoint()?.DisplayName;
            var path = context.Request.Path.Value ?? "/";
            HttpRequestDurationSeconds
                .WithLabels(context.Request.Method, path, context.Response.StatusCode.ToString())
                .Observe(sw.Elapsed.TotalSeconds);
            return Task.CompletedTask;
        });

        await _next(context);
    }
}
