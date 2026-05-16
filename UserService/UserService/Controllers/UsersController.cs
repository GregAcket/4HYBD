using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Models.Const;
using Models.DTOs;
using Services.Interfaces;

namespace UserService.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class UsersController(
    IUserService userService,
    ILogger<UsersController> logger) : ControllerBase
{
    /// <summary>
    /// Create a user profile (called internally by AuthService after registration)
    /// </summary>
    [HttpPost]
    [AllowAnonymous]
    [ProducesResponseType(typeof(UserDto), 201)]
    [ProducesResponseType(409)]
    [ProducesResponseType(400)]
    public async Task<IActionResult> Create([FromBody] CreateUserDto dto)
    {
        try
        {
            var (success, error) = await userService.CreateAsync(dto);
            if (!success)
                return Conflict(error);

            var created = await userService.GetByUidAsync(dto.Uid);
            return CreatedAtAction(nameof(GetByUid), new { uid = dto.Uid }, created);
        }
        catch (Exception e)
        {
            logger.LogError(e, Messages.ERROR, e.GetType().Name, e.Message);
            return Problem(Messages.INTERNAL_ERROR);
        }
    }

    /// <summary>
    /// Get all users
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<UserDto>), 200)]
    [ProducesResponseType(401)]
    public async Task<IActionResult> GetAll()
    {
        var users = await userService.GetAllAsync();
        return Ok(users);
    }

    /// <summary>
    /// Get a user by UID
    /// </summary>
    [HttpGet("{uid:guid}")]
    [ProducesResponseType(typeof(UserDto), 200)]
    [ProducesResponseType(401)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> GetByUid(Guid uid)
    {
        var user = await userService.GetByUidAsync(uid);
        return user is null ? NotFound() : Ok(user);
    }

    /// <summary>endpoint externe</summary>
    [AllowAnonymous]
    [HttpGet("internal/{uid:guid}")]
    [ProducesResponseType(typeof(UserDto), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> GetInternal(Guid uid)
    {
        var user = await userService.GetByUidAsync(uid);
        return user is null ? NotFound() : Ok(user);
    }

    /// <summary>récupère plusieurs utilisateurs en une requête (externe)</summary>
    [AllowAnonymous]
    [HttpGet("internal")]
    [ProducesResponseType(typeof(IEnumerable<UserDto>), 200)]
    public async Task<IActionResult> GetInternalBatch([FromQuery] string ids)
    {
        if (string.IsNullOrWhiteSpace(ids))
            return Ok(Array.Empty<UserDto>());

        var guids = ids.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .Select(s => Guid.TryParse(s, out var g) ? g : (Guid?)null)
            .Where(g => g.HasValue)
            .Select(g => g!.Value)
            .Distinct()
            .ToList();

        var users = new List<UserDto>();
        foreach (var uid in guids)
        {
            var user = await userService.GetByUidAsync(uid);
            if (user is not null) users.Add(user);
        }
        return Ok(users);
    }

    /// <summary>
    /// Update user profile (own user only)
    /// </summary>
    [HttpPatch("{uid:guid}")]
    [ProducesResponseType(typeof(UserDto), 200)]
    [ProducesResponseType(400)]
    [ProducesResponseType(401)]
    [ProducesResponseType(403)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> Update(Guid uid, [FromBody] UpdateUserDto dto)
    {
        try
        {
            var requestorUid = User.FindFirst("sub")?.Value;
            if (requestorUid != uid.ToString())
                return Forbid();

            var (found, _) = await userService.UpdateAsync(uid, dto);
            if (!found)
                return NotFound();

            var updated = await userService.GetByUidAsync(uid);
            return Ok(updated);
        }
        catch (Exception e)
        {
            logger.LogError(e, Messages.ERROR, e.GetType().Name, e.Message);
            return Problem(Messages.INTERNAL_ERROR);
        }
    }

    /// <summary>
    /// Delete a user (own account only)
    /// </summary>
    [HttpDelete("{uid:guid}")]
    [ProducesResponseType(204)]
    [ProducesResponseType(401)]
    [ProducesResponseType(403)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> Delete(Guid uid)
    {
        try
        {
            var requestorUid = User.FindFirst("sub")?.Value;
            if (requestorUid != uid.ToString())
                return Forbid();

            var success = await userService.DeleteAsync(uid);
            return success ? NoContent() : NotFound();
        }
        catch (Exception e)
        {
            logger.LogError(e, Messages.ERROR, e.GetType().Name, e.Message);
            return Problem(Messages.INTERNAL_ERROR);
        }
    }
}
