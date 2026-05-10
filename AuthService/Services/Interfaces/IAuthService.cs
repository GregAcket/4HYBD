using Models.DTOs.AuthDtos;

namespace Services.Interfaces;

public interface IAuthService
{
    Task<RegisterResultDto> RegisterAsync(string email, string password, string username);
    Task<TokenResponseDto> LoginAsync(string email, string password);
}
