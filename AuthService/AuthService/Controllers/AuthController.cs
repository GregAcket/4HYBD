using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Models.Const;
using Models.DTOs.AuthDtos;
using Services.Interfaces;

namespace AuthService.Controllers
{
    [Route("api/[controller]/[action]")]
    [ApiController]
    public class AuthController(
        IAuthService authService,
        ILogger<AuthController> logger) : ControllerBase
    {
        /// <summary>
        /// Register a new user
        /// </summary>
        [HttpPost]
        [ProducesResponseType(201)]
        [ProducesResponseType(400)]
        [ProducesResponseType(409)]
        [ProducesResponseType(500)]
        public async Task<IActionResult> Register([FromBody] RegisterDto dto)
        {
            try
            {
                var result = await authService.RegisterAsync(dto.Email, dto.Password, dto.Username);

                if (!result.Success)
                    return BadRequest(new { result.Error });

                return Created(string.Empty, result);
            }
            catch (DbUpdateException e)
            {
                logger.LogWarning(e, Messages.CONFLICT);
                return Conflict(new { error = Messages.CONFLICT });
            }
            catch (Exception e)
            {
                logger.LogError(e, Messages.ERROR, e.GetType().Name, e.Message);
                return Problem(Messages.INTERNAL_ERROR);
            }
        }

        /// <summary>
        /// Login
        /// </summary>
        [HttpPost]
        [ProducesResponseType(typeof(TokenResponseDto), 200)]
        [ProducesResponseType(401)]
        [ProducesResponseType(500)]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            try
            {
                var result = await authService.LoginAsync(dto.Email, dto.Password);
                return Ok(result);
            }
            catch (UnauthorizedAccessException e)
            {
                logger.LogWarning(e, Messages.ERROR, e.GetType().Name, e.Message);
                return Unauthorized(e.Message);
            }
            catch (Exception e)
            {
                logger.LogError(e, Messages.ERROR, e.GetType().Name, e.Message);
                return Problem(Messages.INTERNAL_ERROR);
            }
        }
    }
}
