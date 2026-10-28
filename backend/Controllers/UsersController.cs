using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using MyN8n.Backend.Middlewares;
using MyN8n.Backend.Services;
using MyN8n.Backend.Utils;

namespace MyN8n.Backend.Controllers;

[ApiController]
[Route("api/users")]
[RequireAuth]
public class UsersController : ControllerBase
{
    private readonly UserService _userService;

    public UsersController(UserService userService)
    {
        _userService = userService;
    }

    private string CurrentUserId => (HttpContext.Items["User"] as TokenPayload)!.Id;

    [HttpGet]
    public async Task<IActionResult> GetUsers()
    {
        var data = await _userService.GetUserByIdAsync(CurrentUserId, CurrentUserId);
        return Ok(new { data = new[] { data } });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetUserById(string id)
    {
        RequestValidator.ValidateResourceId(id, HttpContext.Request.Path);
        var data = await _userService.GetUserByIdAsync(CurrentUserId, id);
        return Ok(new { data });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateUser(string id, [FromBody] JsonElement body)
    {
        RequestValidator.ValidateResourceId(id, HttpContext.Request.Path);
        var (hasName, name) = RequestValidator.ValidateUserUpdate(body, HttpContext.Request.Path);
        var data = await _userService.UpdateUserAsync(CurrentUserId, id, hasName, name);
        return Ok(new { data });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteUser(string id)
    {
        RequestValidator.ValidateResourceId(id, HttpContext.Request.Path);
        var data = await _userService.DeleteUserAsync(CurrentUserId, id);
        return Ok(new { data });
    }
}
