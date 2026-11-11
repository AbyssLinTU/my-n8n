using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using MyN8n.Backend.Data;
using MyN8n.Backend.DTOs;
using MyN8n.Backend.Utils;
using Npgsql;

namespace MyN8n.Backend.Services;

public class NodeExecutionService
{
    private static readonly Regex TemplateRegex = new(@"\{\{\s*\$(input|node|nodes)(?:\.([a-zA-Z0-9_\-\.\[\]]+))?\s*\}\}", RegexOptions.Compiled);
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly AppDbContext _db;

    public NodeExecutionService(IHttpClientFactory httpClientFactory, AppDbContext db)
    {
        _httpClientFactory = httpClientFactory;
        _db = db;
    }

    public string EvaluateTemplate(string? template, JsonElement? inputData, JsonElement? globalNodes = null)
    {
        if (string.IsNullOrEmpty(template)) return string.Empty;
        if (!template.Contains("{{")) return template;

        var preparedTemplate = Regex.Replace(template, @"\{\{\s*\$(input|node|nodes)\[", "{{$$$1.[");

        return TemplateRegex.Replace(preparedTemplate, match =>
        {
            var root = match.Groups[1].Value.ToLowerInvariant();
            var rawPath = match.Groups[2].Success ? match.Groups[2].Value : string.Empty;
            var normalizedPath = Regex.Replace(rawPath, @"\[(\d+)\]", ".$1");
            normalizedPath = Regex.Replace(normalizedPath, @"\[['""]?([^'""\]]+)['""]?\]", ".$1");
            var parts = normalizedPath.Split('.', StringSplitOptions.RemoveEmptyEntries);

            if (root == "input")
            {
                if (inputData == null || !inputData.HasValue || inputData.Value.ValueKind is JsonValueKind.Undefined or JsonValueKind.Null)
                {
                    return string.Empty;
                }

                if (parts.Length == 0)
                {
                    return GetElementValueString(inputData.Value);
                }

                var current = inputData.Value;
                foreach (var part in parts)
                {
                    if (current.ValueKind == JsonValueKind.Object && current.TryGetProperty(part, out var child))
                    {
                        current = child;
                    }
                    else if (current.ValueKind == JsonValueKind.Array && int.TryParse(part, out var index) && index >= 0 && index < current.GetArrayLength())
                    {
                        current = current[index];
                    }
                    else
                    {
                        return string.Empty;
                    }
                }

                return GetElementValueString(current);
            }

            if (parts.Length == 0)
            {
                if (globalNodes.HasValue && globalNodes.Value.ValueKind is not (JsonValueKind.Undefined or JsonValueKind.Null))
                {
                    return GetElementValueString(globalNodes.Value);
                }
                if (inputData.HasValue && inputData.Value.ValueKind == JsonValueKind.Object && inputData.Value.TryGetProperty("__nodes", out var inNodes))
                {
                    return GetElementValueString(inNodes);
                }
                return string.Empty;
            }

            var nodeKey = parts[0];
            var remainingParts = parts.Skip(1).ToArray();

            if (!TryGetNodeElement(globalNodes, inputData, nodeKey, out var nodeElement))
            {
                return string.Empty;
            }

            var nodeTarget = nodeElement;
            if (nodeTarget.ValueKind == JsonValueKind.Object)
            {
                if (remainingParts.Length == 0)
                {
                    if (nodeTarget.TryGetProperty("output", out var outProp))
                    {
                        return GetElementValueString(outProp);
                    }
                    if (nodeTarget.TryGetProperty("outputData", out var outDataProp))
                    {
                        return GetElementValueString(outDataProp);
                    }
                    return GetElementValueString(nodeTarget);
                }

                if (!nodeTarget.TryGetProperty(remainingParts[0], out _))
                {
                    if (nodeTarget.TryGetProperty("output", out var outProp))
                    {
                        nodeTarget = outProp;
                    }
                    else if (nodeTarget.TryGetProperty("outputData", out var outDataProp))
                    {
                        nodeTarget = outDataProp;
                    }
                    else if (nodeTarget.TryGetProperty("data", out var dataProp))
                    {
                        nodeTarget = dataProp;
                    }
                }
            }

            var currentElement = nodeTarget;
            foreach (var part in remainingParts)
            {
                if (currentElement.ValueKind == JsonValueKind.Object && currentElement.TryGetProperty(part, out var child))
                {
                    currentElement = child;
                }
                else if (currentElement.ValueKind == JsonValueKind.Array && int.TryParse(part, out var index) && index >= 0 && index < currentElement.GetArrayLength())
                {
                    currentElement = currentElement[index];
                }
                else
                {
                    return string.Empty;
                }
            }

            return GetElementValueString(currentElement);
        });
    }

    private static bool TryGetNodeElement(JsonElement? globalNodes, JsonElement? inputData, string nodeKey, out JsonElement nodeElement)
    {
        if (globalNodes.HasValue && TryFindInContainer(globalNodes.Value, nodeKey, out nodeElement))
        {
            return true;
        }

        if (inputData.HasValue && inputData.Value.ValueKind == JsonValueKind.Object && inputData.Value.TryGetProperty("__nodes", out var inputNodes))
        {
            if (TryFindInContainer(inputNodes, nodeKey, out nodeElement))
            {
                return true;
            }
        }

        nodeElement = default;
        return false;
    }

    private static bool TryFindInContainer(JsonElement container, string key, out JsonElement element)
    {
        if (container.ValueKind == JsonValueKind.Object)
        {
            if (container.TryGetProperty(key, out element))
            {
                return true;
            }

            foreach (var prop in container.EnumerateObject())
            {
                if (string.Equals(prop.Name, key, StringComparison.OrdinalIgnoreCase))
                {
                    element = prop.Value;
                    return true;
                }
            }

            foreach (var prop in container.EnumerateObject())
            {
                if (prop.Value.ValueKind == JsonValueKind.Object)
                {
                    if ((prop.Value.TryGetProperty("id", out var idProp) && string.Equals(idProp.GetString(), key, StringComparison.OrdinalIgnoreCase)) ||
                        (prop.Value.TryGetProperty("label", out var labelProp) && string.Equals(labelProp.GetString(), key, StringComparison.OrdinalIgnoreCase)) ||
                        (prop.Value.TryGetProperty("name", out var nameProp) && string.Equals(nameProp.GetString(), key, StringComparison.OrdinalIgnoreCase)))
                    {
                        element = prop.Value;
                        return true;
                    }
                }
            }
        }
        else if (container.ValueKind == JsonValueKind.Array)
        {
            foreach (var item in container.EnumerateArray())
            {
                if (item.ValueKind == JsonValueKind.Object)
                {
                    if ((item.TryGetProperty("id", out var idProp) && string.Equals(idProp.GetString(), key, StringComparison.OrdinalIgnoreCase)) ||
                        (item.TryGetProperty("label", out var labelProp) && string.Equals(labelProp.GetString(), key, StringComparison.OrdinalIgnoreCase)) ||
                        (item.TryGetProperty("name", out var nameProp) && string.Equals(nameProp.GetString(), key, StringComparison.OrdinalIgnoreCase)))
                    {
                        element = item;
                        return true;
                    }
                }
            }
        }

        element = default;
        return false;
    }

    private static int CountItems(JsonElement? element)
    {
        if (!element.HasValue) return 0;
        return element.Value.ValueKind switch
        {
            JsonValueKind.Array => element.Value.GetArrayLength(),
            JsonValueKind.Object => element.Value.EnumerateObject().Count(),
            JsonValueKind.Null or JsonValueKind.Undefined => 0,
            _ => 1
        };
    }

    private static string GetElementValueString(JsonElement element)
    {
        return element.ValueKind switch
        {
            JsonValueKind.String => element.GetString() ?? string.Empty,
            JsonValueKind.Number => element.GetRawText(),
            JsonValueKind.True => "true",
            JsonValueKind.False => "false",
            JsonValueKind.Null => string.Empty,
            JsonValueKind.Undefined => string.Empty,
            _ => element.GetRawText()
        };
    }

    public static TimeSpan GeminiRetryDelay = TimeSpan.FromSeconds(1);

    private static readonly System.Text.RegularExpressions.Regex ModelNamePattern =
        new(@"^[A-Za-z0-9][A-Za-z0-9.\-]{0,63}$", System.Text.RegularExpressions.RegexOptions.Compiled);

    private static string? ResolveModel(string? requested, bool isGemini)
    {
        if (string.IsNullOrWhiteSpace(requested))
        {
            return null;
        }
        var name = requested.Trim();
        if (!ModelNamePattern.IsMatch(name))
        {
            return null;
        }
        var providerOk = isGemini ? name.StartsWith("gemini-") : (name.StartsWith("gpt-") || name.StartsWith("o"));
        return providerOk ? name : null;
    }
    private const int GeminiMaxAttempts = 3;

    private async Task<(int Status, object Result)> CallGeminiAsync(string prompt, NodeStepExecuteDto dto)
    {
        var model = ResolveModel(dto.Model, isGemini: true)
            ?? Environment.GetEnvironmentVariable("GEMINI_MODEL")
            ?? "gemini-3.8-flash";
        try
        {
            var client = _httpClientFactory.CreateClient();
            var payload = JsonSerializer.Serialize(new
            {
                contents = new[] { new { role = "user", parts = new[] { new { text = prompt } } } }
            });

            System.Net.Http.HttpResponseMessage res = null!;
            string resText = string.Empty;
            for (var attempt = 1; attempt <= GeminiMaxAttempts; attempt++)
            {
                using var request = new System.Net.Http.HttpRequestMessage(
                    System.Net.Http.HttpMethod.Post,
                    $"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent");
                request.Headers.Add("x-goog-api-key", dto.ApiKey);
                request.Content = new StringContent(payload, Encoding.UTF8, "application/json");

                res = await client.SendAsync(request);
                resText = await res.Content.ReadAsStringAsync();

                var retryable = res.StatusCode is System.Net.HttpStatusCode.TooManyRequests
                    or System.Net.HttpStatusCode.InternalServerError
                    or System.Net.HttpStatusCode.ServiceUnavailable;
                if (!retryable || attempt == GeminiMaxAttempts)
                {
                    break;
                }
                await Task.Delay(GeminiRetryDelay * attempt);
            }

            if (!res.IsSuccessStatusCode)
            {
                return ((int)res.StatusCode, new
                {
                    status = "error",
                    agent = "AI Agent",
                    provider = "gemini",
                    model,
                    prompt,
                    error = resText,
                    timestamp = DateTime.UtcNow.ToString("O")
                });
            }

            using var doc = JsonDocument.Parse(resText);
            var reply = doc.RootElement
                .GetProperty("candidates")[0]
                .GetProperty("content")
                .GetProperty("parts")[0]
                .GetProperty("text")
                .GetString() ?? string.Empty;

            return (200, new
            {
                status = "success",
                agent = "AI Agent",
                provider = "gemini",
                model,
                prompt,
                agentResponse = reply,
                output = reply,
                timestamp = DateTime.UtcNow.ToString("O")
            });
        }
        catch (Exception ex)
        {
            return (500, new
            {
                status = "error",
                agent = "AI Agent",
                provider = "gemini",
                model,
                prompt,
                error = ex.Message,
                timestamp = DateTime.UtcNow.ToString("O")
            });
        }
    }

    public async Task<(int Status, object Result)> ExecuteStepAsync(NodeStepExecuteDto dto)
    {
        dto = dto with { ApiKey = dto.ApiKey?.Trim() };

        var category = dto.Category?.Trim().ToLowerInvariant() ?? "http";

        switch (category)
        {
            case "trigger":
                return (200, new
                {
                    @event = "trigger_fired",
                    timestamp = DateTime.UtcNow.ToString("O"),
                    data = new
                    {
                        id = 1,
                        user = "Alex Dev",
                        action = "webhook_event",
                        payload = new
                        {
                            message = "Workflow triggered with input data"
                        }
                    }
                });

            case "router":
                var propPath = string.IsNullOrEmpty(dto.Url) ? "id" : dto.Url;
                var op = string.IsNullOrEmpty(dto.Method) ? "equals" : dto.Method;
                var targetVal = string.IsNullOrEmpty(dto.ApiKey) ? "1" : dto.ApiKey;

                var actualValStr = "null";
                if (dto.InputContext.HasValue && dto.InputContext.Value.ValueKind == JsonValueKind.Object)
                {
                    var current = dto.InputContext.Value;
                    var parts = propPath.Split('.');
                    var found = true;
                    foreach (var part in parts)
                    {
                        if (current.ValueKind == JsonValueKind.Object && current.TryGetProperty(part, out var child))
                        {
                            current = child;
                        }
                        else if (current.ValueKind == JsonValueKind.Array && int.TryParse(part, out var index) && index >= 0 && index < current.GetArrayLength())
                        {
                            current = current[index];
                        }
                        else
                        {
                            found = false;
                            break;
                        }
                    }
                    if (found)
                    {
                        actualValStr = GetElementValueString(current);
                    }
                }

                var isMatch = false;
                var opNorm = op.ToLowerInvariant();
                switch (opNorm)
                {
                    case "equals":
                    case "equal":
                    case "==":
                        if (double.TryParse(actualValStr, System.Globalization.NumberStyles.Any, System.Globalization.CultureInfo.InvariantCulture, out var aNum) &&
                            double.TryParse(targetVal, System.Globalization.NumberStyles.Any, System.Globalization.CultureInfo.InvariantCulture, out var tNum))
                        {
                            isMatch = Math.Abs(aNum - tNum) < 0.0000001;
                        }
                        else
                        {
                            isMatch = string.Equals(actualValStr, targetVal, StringComparison.OrdinalIgnoreCase);
                        }
                        break;

                    case "greater_than":
                    case ">":
                    case "gt":
                        if (double.TryParse(actualValStr, System.Globalization.NumberStyles.Any, System.Globalization.CultureInfo.InvariantCulture, out var g1) &&
                            double.TryParse(targetVal, System.Globalization.NumberStyles.Any, System.Globalization.CultureInfo.InvariantCulture, out var g2))
                        {
                            isMatch = g1 > g2;
                        }
                        else
                        {
                            isMatch = string.Compare(actualValStr, targetVal, StringComparison.OrdinalIgnoreCase) > 0;
                        }
                        break;

                    case "less_than":
                    case "<":
                    case "lt":
                        if (double.TryParse(actualValStr, System.Globalization.NumberStyles.Any, System.Globalization.CultureInfo.InvariantCulture, out var l1) &&
                            double.TryParse(targetVal, System.Globalization.NumberStyles.Any, System.Globalization.CultureInfo.InvariantCulture, out var l2))
                        {
                            isMatch = l1 < l2;
                        }
                        else
                        {
                            isMatch = string.Compare(actualValStr, targetVal, StringComparison.OrdinalIgnoreCase) < 0;
                        }
                        break;

                    case "contains":
                        isMatch = actualValStr != "null" && actualValStr.Contains(targetVal, StringComparison.OrdinalIgnoreCase);
                        break;

                    case "is_truthy":
                    case "truthy":
                        isMatch = actualValStr != "null" &&
                                  !string.IsNullOrEmpty(actualValStr) &&
                                  actualValStr != "0" &&
                                  !string.Equals(actualValStr, "false", StringComparison.OrdinalIgnoreCase);
                        break;

                    default:
                        isMatch = string.Equals(actualValStr, targetVal, StringComparison.OrdinalIgnoreCase);
                        break;
                }

                return (200, new
                {
                    status = "evaluated",
                    nodeType = "Router / IF Logic",
                    branch = isMatch ? "TRUE (Branch A)" : "FALSE (Branch B)",
                    routedOutput = isMatch ? "Branch TRUE" : "Branch FALSE",
                    evaluatedCondition = $"{propPath} ({actualValStr}) {op} {targetVal}",
                    isMatch,
                    outputData = dto.InputContext,
                    passedData = dto.InputContext
                });

            case "transform":
            case "data-transform":
            case "datatransform":
                var mode = string.IsNullOrEmpty(dto.Method) ? "map" : dto.Method.Trim().ToLowerInvariant();
                object? resultObj = null;

                if (!string.IsNullOrEmpty(dto.Url))
                {
                    var fields = dto.Url.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
                    if (dto.InputContext.HasValue && dto.InputContext.Value.ValueKind == JsonValueKind.Object)
                    {
                        var dict = new Dictionary<string, object?>();
                        foreach (var field in fields)
                        {
                            if (dto.InputContext.Value.TryGetProperty(field, out var prop))
                            {
                                dict[field] = JsonSerializer.Deserialize<object>(prop.GetRawText());
                            }
                        }
                        resultObj = dict;
                    }
                    else if (dto.InputContext.HasValue && dto.InputContext.Value.ValueKind == JsonValueKind.Array)
                    {
                        var list = new List<Dictionary<string, object?>>();
                        foreach (var item in dto.InputContext.Value.EnumerateArray())
                        {
                            if (item.ValueKind == JsonValueKind.Object)
                            {
                                var dict = new Dictionary<string, object?>();
                                foreach (var field in fields)
                                {
                                    if (item.TryGetProperty(field, out var prop))
                                    {
                                        dict[field] = JsonSerializer.Deserialize<object>(prop.GetRawText());
                                    }
                                }
                                list.Add(dict);
                            }
                        }
                        resultObj = list;
                    }
                    else
                    {
                        resultObj = dto.InputContext;
                    }
                }
                else if (!string.IsNullOrEmpty(dto.Payload) || !string.IsNullOrEmpty(dto.Code))
                {
                    var templateStr = !string.IsNullOrEmpty(dto.Payload) ? dto.Payload : dto.Code;
                    var interpolated = EvaluateTemplate(templateStr, dto.InputContext, dto.GlobalNodes);
                    try
                    {
                        resultObj = JsonSerializer.Deserialize<JsonElement>(interpolated);
                    }
                    catch
                    {
                        resultObj = interpolated;
                    }
                }
                else if (mode == "flatten")
                {
                    if (dto.InputContext.HasValue && dto.InputContext.Value.ValueKind == JsonValueKind.Array)
                    {
                        var flattened = new List<object?>();
                        foreach (var item in dto.InputContext.Value.EnumerateArray())
                        {
                            if (item.ValueKind == JsonValueKind.Array)
                            {
                                foreach (var sub in item.EnumerateArray())
                                {
                                    flattened.Add(JsonSerializer.Deserialize<object>(sub.GetRawText()));
                                }
                            }
                            else
                            {
                                flattened.Add(JsonSerializer.Deserialize<object>(item.GetRawText()));
                            }
                        }
                        resultObj = flattened;
                    }
                    else
                    {
                        resultObj = dto.InputContext;
                    }
                }
                else if (mode == "filter")
                {
                    if (dto.InputContext.HasValue && dto.InputContext.Value.ValueKind == JsonValueKind.Array)
                    {
                        var filterProp = dto.Url?.Trim();
                        var filterVal = dto.ApiKey?.Trim();
                        var filtered = new List<object?>();
                        foreach (var item in dto.InputContext.Value.EnumerateArray())
                        {
                            if (string.IsNullOrEmpty(filterProp))
                            {
                                filtered.Add(JsonSerializer.Deserialize<object>(item.GetRawText()));
                            }
                            else if (item.ValueKind == JsonValueKind.Object && item.TryGetProperty(filterProp, out var p))
                            {
                                var strVal = GetElementValueString(p);
                                if (string.IsNullOrEmpty(filterVal))
                                {
                                    if (!string.IsNullOrEmpty(strVal) && strVal != "0" && !string.Equals(strVal, "false", StringComparison.OrdinalIgnoreCase))
                                    {
                                        filtered.Add(JsonSerializer.Deserialize<object>(item.GetRawText()));
                                    }
                                }
                                else if (string.Equals(strVal, filterVal, StringComparison.OrdinalIgnoreCase))
                                {
                                    filtered.Add(JsonSerializer.Deserialize<object>(item.GetRawText()));
                                }
                            }
                        }
                        resultObj = filtered;
                    }
                    else
                    {
                        resultObj = dto.InputContext;
                    }
                }
                else
                {
                    resultObj = dto.InputContext;
                }

                return (200, new
                {
                    nodeType = "Data Transform",
                    operation = string.IsNullOrEmpty(dto.Method) ? "map" : dto.Method,
                    output = resultObj,
                    timestamp = DateTime.UtcNow.ToString("O")
                });

            case "crypto":
            case "cryptography":
                var algorithm = string.IsNullOrEmpty(dto.Method) ? "SHA256" : dto.Method.Trim().ToUpperInvariant();
                var rawValue = EvaluateTemplate(
                    string.IsNullOrEmpty(dto.Prompt)
                        ? (string.IsNullOrEmpty(dto.Url) ? "my-n8n-payload" : dto.Url)
                        : dto.Prompt,
                    dto.InputContext,
                    dto.GlobalNodes
                );

                string computedValue;
                switch (algorithm)
                {
                    case "SHA256":
                    case "SHA-256":
                        computedValue = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(rawValue))).ToLowerInvariant();
                        break;

                    case "SHA512":
                    case "SHA-512":
                        computedValue = Convert.ToHexString(SHA512.HashData(Encoding.UTF8.GetBytes(rawValue))).ToLowerInvariant();
                        break;

                    case "MD5":
                        computedValue = Convert.ToHexString(MD5.HashData(Encoding.UTF8.GetBytes(rawValue))).ToLowerInvariant();
                        break;

                    case "HMAC-SHA256":
                    case "HMAC_SHA256":
                    case "HMACSHA256":
                        var hmacKey = string.IsNullOrEmpty(dto.ApiKey) ? "my-n8n-secret" : dto.ApiKey;
                        computedValue = Convert.ToHexString(HMACSHA256.HashData(Encoding.UTF8.GetBytes(hmacKey), Encoding.UTF8.GetBytes(rawValue))).ToLowerInvariant();
                        break;

                    case "BASE64":
                    case "BASE64_ENCODE":
                    case "BASE64-ENCODE":
                    case "BASE64ENCODE":
                        computedValue = Convert.ToBase64String(Encoding.UTF8.GetBytes(rawValue));
                        break;

                    case "BASE64_DECODE":
                    case "BASE64-DECODE":
                    case "BASE64DECODE":
                        try
                        {
                            computedValue = Encoding.UTF8.GetString(Convert.FromBase64String(rawValue));
                        }
                        catch
                        {
                            computedValue = rawValue;
                        }
                        break;

                    case "UUID":
                    case "GUID":
                        computedValue = Guid.NewGuid().ToString();
                        break;

                    default:
                        computedValue = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(rawValue))).ToLowerInvariant();
                        break;
                }

                return (200, new
                {
                    nodeType = "Crypto Utility",
                    algorithm,
                    input = rawValue,
                    output = computedValue,
                    timestamp = DateTime.UtcNow.ToString("O")
                });

            case "slack":
            case "discord":
                var webhookUrl = EvaluateTemplate(dto.Url, dto.InputContext, dto.GlobalNodes);
                var message = EvaluateTemplate(!string.IsNullOrEmpty(dto.Prompt) ? dto.Prompt : "Automated alert from workflow", dto.InputContext, dto.GlobalNodes);
                var channel = string.IsNullOrEmpty(dto.ApiKey) ? "#general" : dto.ApiKey;

                if (webhookUrl.StartsWith("https://hooks.slack.com/", StringComparison.OrdinalIgnoreCase) ||
                    webhookUrl.StartsWith("https://discord.com/api/webhooks/", StringComparison.OrdinalIgnoreCase))
                {
                    try
                    {
                        var client = _httpClientFactory.CreateClient();
                        var payloadObj = webhookUrl.StartsWith("https://discord.com/api/webhooks/", StringComparison.OrdinalIgnoreCase)
                            ? (object)new { content = message }
                            : new { text = message, channel };
                        var jsonContent = new StringContent(JsonSerializer.Serialize(payloadObj), Encoding.UTF8, "application/json");
                        var res = await client.PostAsync(webhookUrl, jsonContent);
                        var txt = await res.Content.ReadAsStringAsync();
                        return ((int)res.StatusCode, new
                        {
                            ok = res.IsSuccessStatusCode,
                            nodeType = "Slack / Discord Webhook",
                            channel,
                            message,
                            deliveryStatus = res.IsSuccessStatusCode ? "delivered" : "failed",
                            response = txt,
                            timestamp = DateTime.UtcNow.ToString("O")
                        });
                    }
                    catch (Exception ex)
                    {
                        return (500, new
                        {
                            ok = false,
                            nodeType = "Slack / Discord Webhook",
                            channel,
                            message,
                            deliveryStatus = "failed",
                            error = ex.Message,
                            timestamp = DateTime.UtcNow.ToString("O")
                        });
                    }
                }

                return (200, new
                {
                    ok = true,
                    nodeType = "Slack / Discord Webhook",
                    channel,
                    message,
                    deliveryStatus = "delivered",
                    timestamp = DateTime.UtcNow.ToString("O")
                });

            case "email":
            case "mail":
                var recipient = EvaluateTemplate(string.IsNullOrEmpty(dto.Url) ? "team@example.com" : dto.Url, dto.InputContext, dto.GlobalNodes);
                var subject = EvaluateTemplate(string.IsNullOrEmpty(dto.ApiKey) ? "Workflow Notification" : dto.ApiKey, dto.InputContext, dto.GlobalNodes);
                var body = EvaluateTemplate(string.IsNullOrEmpty(dto.Prompt) ? "Workflow step completed." : dto.Prompt, dto.InputContext, dto.GlobalNodes);

                return (200, new
                {
                    ok = true,
                    nodeType = "Email Dispatch",
                    to = recipient,
                    subject,
                    bodyPreview = body,
                    messageId = $"<{Guid.NewGuid():N}@my-n8n.local>",
                    status = "sent",
                    timestamp = DateTime.UtcNow.ToString("O")
                });

            case "delay":
            case "wait":
            case "sleep":
                var delayCandidate = !string.IsNullOrEmpty(dto.Url) ? dto.Url : dto.ApiKey;
                var delayMs = 500;
                if (!string.IsNullOrEmpty(delayCandidate) && int.TryParse(delayCandidate, out var parsedMs))
                {
                    delayMs = Math.Clamp(parsedMs, 50, 5000);
                }

                await Task.Delay(delayMs);

                return (200, new
                {
                    nodeType = "Wait / Delay Timer",
                    delayedMs = delayMs,
                    passedData = dto.InputContext,
                    output = dto.InputContext,
                    resumedAt = DateTime.UtcNow.ToString("O")
                });

            case "merge":
            case "aggregate":
            case "aggregator":
                return (200, new
                {
                    nodeType = "Merge / Aggregator",
                    mode = string.IsNullOrEmpty(dto.Method) ? "combine" : dto.Method,
                    mergedInput = dto.InputContext,
                    itemCount = CountItems(dto.InputContext),
                    output = dto.InputContext,
                    timestamp = DateTime.UtcNow.ToString("O")
                });

            case "telegram":
                var chatId = EvaluateTemplate(string.IsNullOrEmpty(dto.Url) ? "@my_channel" : dto.Url, dto.InputContext, dto.GlobalNodes);
                var text = EvaluateTemplate(!string.IsNullOrEmpty(dto.Prompt) ? dto.Prompt : (!string.IsNullOrEmpty(dto.Payload) ? dto.Payload : "Notification from my-n8n"), dto.InputContext, dto.GlobalNodes);

                if (!string.IsNullOrEmpty(dto.ApiKey) && dto.ApiKey.Contains(':'))
                {
                    try
                    {
                        var client = _httpClientFactory.CreateClient();
                        var telegramUrl = $"https://api.telegram.org/bot{dto.ApiKey}/sendMessage";
                        var payloadObj = new { chat_id = chatId, text };
                        var jsonContent = new StringContent(JsonSerializer.Serialize(payloadObj), Encoding.UTF8, "application/json");
                        var res = await client.PostAsync(telegramUrl, jsonContent);
                        var txt = await res.Content.ReadAsStringAsync();
                        object parsed;
                        try
                        {
                            parsed = JsonSerializer.Deserialize<JsonElement>(txt);
                        }
                        catch
                        {
                            parsed = new { raw = txt };
                        }
                        return ((int)res.StatusCode, parsed);
                    }
                    catch (Exception ex)
                    {
                        return (500, new { ok = false, error = ex.Message, timestamp = DateTime.UtcNow.ToString("O") });
                    }
                }

                var tokenMask = !string.IsNullOrEmpty(dto.ApiKey) && dto.ApiKey.Length >= 4
                    ? "●●●●" + dto.ApiKey[^4..]
                    : "Mock Token";

                return (200, new
                {
                    ok = true,
                    status = "sent_mock",
                    details = new
                    {
                        chatId,
                        text,
                        tokenUsed = tokenMask,
                        timestamp = DateTime.UtcNow.ToString("O")
                    }
                });

            case "postgres":
            case "postgresql":
            {
                var pgRawUrl = dto.Url?.Trim() ?? string.Empty;
                var pgOperation = string.IsNullOrWhiteSpace(dto.Method)
                    ? (string.IsNullOrWhiteSpace(dto.Code) ? PostgresOperations.SelectAll : PostgresOperations.Raw)
                    : dto.Method;
                var pgRawSql = EvaluateTemplate(dto.Code, dto.InputContext, dto.GlobalNodes);
                var pgTable = string.IsNullOrWhiteSpace(dto.Table) ? null : EvaluateTemplate(dto.Table, dto.InputContext, dto.GlobalNodes);
                var pgColumn = string.IsNullOrWhiteSpace(dto.Column) ? null : EvaluateTemplate(dto.Column, dto.InputContext, dto.GlobalNodes);
                var pgValue = dto.Value is null ? null : EvaluateTemplate(dto.Value, dto.InputContext, dto.GlobalNodes);

                if (string.IsNullOrEmpty(pgRawUrl))
                {
                    return (400, new { status = "error", database = "PostgreSQL", operation = pgOperation, error = "Connection string is required. Set the database URL of your local PostgreSQL.", timestamp = DateTime.UtcNow.ToString("O") });
                }

                if (!(pgRawUrl.StartsWith("postgres://") || pgRawUrl.StartsWith("postgresql://") || pgRawUrl.Contains("Host=", StringComparison.OrdinalIgnoreCase)))
                {
                    return (400, new { status = "error", database = "PostgreSQL", operation = pgOperation, error = "Invalid connection string. Expected postgresql://user:password@host:port/database.", timestamp = DateTime.UtcNow.ToString("O") });
                }

                JsonElement? pgData = dto.InputContext;
                if (!string.IsNullOrWhiteSpace(dto.Payload))
                {
                    try
                    {
                        pgData = JsonSerializer.Deserialize<JsonElement>(EvaluateTemplate(dto.Payload, dto.InputContext, dto.GlobalNodes));
                    }
                    catch (JsonException ex)
                    {
                        return (400, new { status = "error", database = "PostgreSQL", operation = pgOperation, error = "Payload is not valid JSON: " + ex.Message, timestamp = DateTime.UtcNow.ToString("O") });
                    }
                }

                PostgresStatement pgStatement;
                try
                {
                    pgStatement = PostgresOperations.Build(pgOperation, pgTable, pgColumn, pgValue, pgData, pgRawSql);
                }
                catch (ArgumentException ex)
                {
                    return (400, new { status = "error", database = "PostgreSQL", operation = pgOperation, error = ex.Message, timestamp = DateTime.UtcNow.ToString("O") });
                }

                var pgConnStr = ConfigHelper.GetPostgresConnectionString(pgRawUrl);

                try
                {
                    await using var pgConn = new NpgsqlConnection(pgConnStr);
                    await pgConn.OpenAsync();
                    await using var pgCmd = new NpgsqlCommand(pgStatement.Sql, pgConn);
                    pgCmd.CommandTimeout = 10;
                    foreach (var parameter in pgStatement.Parameters)
                    {
                        pgCmd.Parameters.Add(parameter);
                    }

                    await using var pgReader = await pgCmd.ExecuteReaderAsync();
                    var pgRows = new List<Dictionary<string, object?>>();
                    if (pgReader.FieldCount > 0)
                    {
                        while (await pgReader.ReadAsync())
                        {
                            var pgRow = new Dictionary<string, object?>();
                            for (var i = 0; i < pgReader.FieldCount; i++)
                            {
                                pgRow[pgReader.GetName(i)] = pgReader.IsDBNull(i) ? null : pgReader.GetValue(i);
                            }
                            pgRows.Add(pgRow);
                        }
                    }

                    return (200, new
                    {
                        status = "success",
                        database = "PostgreSQL",
                        operation = pgOperation,
                        executedQuery = pgStatement.Sql,
                        rowCount = pgRows.Count,
                        rowsAffected = pgReader.RecordsAffected,
                        rows = pgRows,
                        timestamp = DateTime.UtcNow.ToString("O")
                    });
                }
                catch (NpgsqlException ex)
                {
                    return (500, new { status = "error", database = "PostgreSQL", operation = pgOperation, executedQuery = pgStatement.Sql, error = ex.Message, timestamp = DateTime.UtcNow.ToString("O") });
                }
            }
            case "agent":
            case "ai":
                var prompt = EvaluateTemplate(
                    string.IsNullOrEmpty(dto.Prompt) ? "Process incoming data" : dto.Prompt,
                    dto.InputContext,
                    dto.GlobalNodes
                );

                if (!string.IsNullOrEmpty(dto.ApiKey) && !dto.ApiKey.StartsWith("sk-") && !dto.ApiKey.StartsWith("AIza"))
                {
                    return (400, new
                    {
                        status = "error",
                        agent = "AI Agent",
                        prompt,
                        error = "Unrecognized API key format. Expected an OpenAI key starting with sk- or a Gemini key starting with AIza.",
                        timestamp = DateTime.UtcNow.ToString("O")
                    });
                }

                if (!string.IsNullOrEmpty(dto.ApiKey) && dto.ApiKey.StartsWith("AIza"))
                {
                    return await CallGeminiAsync(prompt, dto);
                }

                if (!string.IsNullOrEmpty(dto.ApiKey) && dto.ApiKey.StartsWith("sk-"))
                {
                    try
                    {
                        var client = _httpClientFactory.CreateClient();
                        client.DefaultRequestHeaders.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", dto.ApiKey);
                        var requestBody = new
                        {
                            model = ResolveModel(dto.Model, isGemini: false) ?? "gpt-6.1-terra",
                            messages = new object[]
                            {
                                new { role = "user", content = prompt }
                            }
                        };
                        var res = await client.PostAsync(
                            "https://api.openai.com/v1/chat/completions",
                            new StringContent(JsonSerializer.Serialize(requestBody), Encoding.UTF8, "application/json")
                        );
                        var resText = await res.Content.ReadAsStringAsync();
                        if (res.IsSuccessStatusCode)
                        {
                            using var doc = JsonDocument.Parse(resText);
                            var reply = doc.RootElement
                                .GetProperty("choices")[0]
                                .GetProperty("message")
                                .GetProperty("content")
                                .GetString() ?? string.Empty;

                            return (200, new
                            {
                                status = "success",
                                agent = "AI Agent",
                                prompt,
                                    agentResponse = reply,
                                output = reply,
                                timestamp = DateTime.UtcNow.ToString("O")
                            });
                        }

                        return ((int)res.StatusCode, new
                        {
                            status = "error",
                            agent = "AI Agent",
                            prompt,
                            error = resText,
                            timestamp = DateTime.UtcNow.ToString("O")
                        });
                    }
                    catch (Exception ex)
                    {
                        return (500, new
                        {
                            status = "error",
                            agent = "AI Agent",
                            prompt,
                            error = ex.Message,
                            timestamp = DateTime.UtcNow.ToString("O")
                        });
                    }
                }

                return (200, new
                {
                    status = "success",
                    agent = "AI Agent",
                    prompt,
                    agentResponse = $"[AI Agent Response] Processed with prompt: \"{prompt}\".",
                    output = $"[AI Agent Response] Processed with prompt: \"{prompt}\".",
                    timestamp = DateTime.UtcNow.ToString("O")
                });

            case "http":
            default:
                var targetUrl = EvaluateTemplate(
                    string.IsNullOrEmpty(dto.Url) ? "https://jsonplaceholder.typicode.com/posts/1" : dto.Url,
                    dto.InputContext,
                    dto.GlobalNodes
                );
                var method = string.IsNullOrEmpty(dto.Method) ? "GET" : dto.Method.ToUpperInvariant();

                try
                {
                    var client = _httpClientFactory.CreateClient();
                    using var req = new HttpRequestMessage(new HttpMethod(method), targetUrl);
                    if (!string.IsNullOrEmpty(dto.ApiKey))
                    {
                        req.Headers.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", dto.ApiKey);
                    }
                    if (method != "GET" && !string.IsNullOrEmpty(dto.Payload))
                    {
                        var bodyStr = EvaluateTemplate(dto.Payload, dto.InputContext, dto.GlobalNodes);
                        req.Content = new StringContent(bodyStr, Encoding.UTF8, "application/json");
                    }

                    var res = await client.SendAsync(req);
                    var txt = await res.Content.ReadAsStringAsync();
                    object resultData;
                    try
                    {
                        resultData = JsonSerializer.Deserialize<JsonElement>(txt);
                    }
                    catch
                    {
                        resultData = new { responseText = txt, status = (int)res.StatusCode };
                    }
                    return ((int)res.StatusCode, resultData);
                }
                catch (Exception ex)
                {
                    return (500, new { error = ex.Message, url = targetUrl, method });
                }
        }
    }
}
