using Microsoft.AspNetCore.Mvc;
using MyN8n.Backend.DTOs;
using MyN8n.Backend.Middlewares;
using MyN8n.Backend.Services;
using MyN8n.Backend.Utils;

namespace MyN8n.Backend.Controllers;

[ApiController]
[Route("api/executions")]
[RequireAuth]
public class ExecutionsController : ControllerBase
{
    private readonly ExecutionService _executionService;
    private readonly NodeExecutionService _nodeExecutionService;

    public ExecutionsController(ExecutionService executionService, NodeExecutionService nodeExecutionService)
    {
        _executionService = executionService;
        _nodeExecutionService = nodeExecutionService;
    }

    private string CurrentUserId => (HttpContext.Items["User"] as TokenPayload)!.Id;

    [HttpGet]
    public async Task<IActionResult> GetAllExecutions()
    {
        var data = await _executionService.GetAllExecutionsAsync(CurrentUserId);
        return Ok(new { data });
    }

    [HttpGet("user/{userId}")]
    public async Task<IActionResult> GetExecutionsByUserId(string userId)
    {
        RequestValidator.ValidateResourceId(userId, HttpContext.Request.Path);
        var data = await _executionService.GetExecutionsByUserIdAsync(CurrentUserId, userId);
        return Ok(new { data });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetExecutionById(string id)
    {
        RequestValidator.ValidateResourceId(id, HttpContext.Request.Path);
        var data = await _executionService.GetExecutionByIdAsync(CurrentUserId, id);
        return Ok(new { data });
    }

    [HttpPost]
    public async Task<IActionResult> CreateExecution([FromBody] ExecutionCreateDto? body)
    {
        var workflowId = RequestValidator.ValidateExecutionCreate(body, HttpContext.Request.Path);
        var data = await _executionService.CreateExecutionAsync(CurrentUserId, workflowId, body?.Status);
        return StatusCode(201, new { data });
    }

    [HttpPost("run-node")]
    public async Task<IActionResult> RunNode([FromBody] NodeStepExecuteDto body)
    {
        var (status, result) = await _nodeExecutionService.ExecuteStepAsync(body);
        return Ok(new { data = new { status, result } });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateExecution(string id, [FromBody] ExecutionUpdateDto? body)
    {
        RequestValidator.ValidateResourceId(id, HttpContext.Request.Path);
        var status = RequestValidator.ValidateExecutionUpdate(body, HttpContext.Request.Path);
        var data = await _executionService.UpdateExecutionAsync(CurrentUserId, id, status);
        return Ok(new { data });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteExecution(string id)
    {
        RequestValidator.ValidateResourceId(id, HttpContext.Request.Path);
        var data = await _executionService.DeleteExecutionAsync(CurrentUserId, id);
        return Ok(new { data });
    }
}
