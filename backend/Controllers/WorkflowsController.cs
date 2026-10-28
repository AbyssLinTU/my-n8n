using Microsoft.AspNetCore.Mvc;
using MyN8n.Backend.DTOs;
using MyN8n.Backend.Middlewares;
using MyN8n.Backend.Services;
using MyN8n.Backend.Utils;

namespace MyN8n.Backend.Controllers;

[ApiController]
[Route("api/workflows")]
[RequireAuth]
public class WorkflowsController : ControllerBase
{
    private readonly WorkflowService _workflowService;

    public WorkflowsController(WorkflowService workflowService)
    {
        _workflowService = workflowService;
    }

    private string CurrentUserId => (HttpContext.Items["User"] as TokenPayload)!.Id;

    [HttpGet]
    public async Task<IActionResult> GetAllWorkflows()
    {
        var data = await _workflowService.GetAllWorkflowsAsync(CurrentUserId);
        return Ok(new { data });
    }

    [HttpGet("user/{userId}")]
    public async Task<IActionResult> GetWorkflowsByUserId(string userId)
    {
        RequestValidator.ValidateResourceId(userId, HttpContext.Request.Path);
        var data = await _workflowService.GetWorkflowsByUserIdAsync(CurrentUserId, userId);
        return Ok(new { data });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetWorkflowById(string id)
    {
        RequestValidator.ValidateResourceId(id, HttpContext.Request.Path);
        var data = await _workflowService.GetWorkflowByIdAsync(CurrentUserId, id);
        return Ok(new { data });
    }

    [HttpPost]
    public async Task<IActionResult> CreateWorkflow([FromBody] WorkflowCreateDto? body)
    {
        var (title, content) = RequestValidator.ValidateWorkflowCreate(body, HttpContext.Request.Path);
        var data = await _workflowService.CreateWorkflowAsync(CurrentUserId, title, content);
        return StatusCode(201, new { data });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateWorkflow(string id, [FromBody] WorkflowUpdateDto? body)
    {
        RequestValidator.ValidateResourceId(id, HttpContext.Request.Path);
        var (title, content) = RequestValidator.ValidateWorkflowUpdate(body, HttpContext.Request.Path);
        var data = await _workflowService.UpdateWorkflowAsync(CurrentUserId, id, title, content);
        return Ok(new { data });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteWorkflow(string id)
    {
        RequestValidator.ValidateResourceId(id, HttpContext.Request.Path);
        var data = await _workflowService.DeleteWorkflowAsync(CurrentUserId, id);
        return Ok(new { data });
    }
}
