using Microsoft.AspNetCore.Mvc;
using MyN8n.Backend.DTOs;
using MyN8n.Backend.Middlewares;
using MyN8n.Backend.Services;
using MyN8n.Backend.Utils;

namespace MyN8n.Backend.Controllers;

[ApiController]
[Route("api/credentials")]
[RequireAuth]
public class CredentialsController : ControllerBase
{
    private readonly CredentialsService _credentialsService;

    public CredentialsController(CredentialsService credentialsService)
    {
        _credentialsService = credentialsService;
    }

    private string CurrentUserId => (HttpContext.Items["User"] as TokenPayload)!.Id;

    [HttpGet]
    public async Task<IActionResult> GetAllCredentials()
    {
        var data = await _credentialsService.GetAllCredentialsAsync(CurrentUserId);
        return Ok(new { data });
    }

    [HttpGet("user/{userId}")]
    public async Task<IActionResult> GetCredentialsByUserId(string userId)
    {
        RequestValidator.ValidateResourceId(userId, HttpContext.Request.Path);
        var data = await _credentialsService.GetCredentialsByUserIdAsync(CurrentUserId, userId);
        return Ok(new { data });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetCredentialById(string id)
    {
        RequestValidator.ValidateResourceId(id, HttpContext.Request.Path);
        var data = await _credentialsService.GetCredentialByIdAsync(CurrentUserId, id);
        return Ok(new { data });
    }

    [HttpPost]
    public async Task<IActionResult> CreateCredential([FromBody] CredentialCreateDto? body)
    {
        var (name, content) = RequestValidator.ValidateCredentialCreate(body, HttpContext.Request.Path);
        var data = await _credentialsService.CreateCredentialAsync(CurrentUserId, name, content);
        return StatusCode(201, new { data });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateCredential(string id, [FromBody] CredentialUpdateDto? body)
    {
        RequestValidator.ValidateResourceId(id, HttpContext.Request.Path);
        var (name, content) = RequestValidator.ValidateCredentialUpdate(body, HttpContext.Request.Path);
        var data = await _credentialsService.UpdateCredentialAsync(CurrentUserId, id, name, content);
        return Ok(new { data });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteCredential(string id)
    {
        RequestValidator.ValidateResourceId(id, HttpContext.Request.Path);
        var data = await _credentialsService.DeleteCredentialAsync(CurrentUserId, id);
        return Ok(new { data });
    }
}
