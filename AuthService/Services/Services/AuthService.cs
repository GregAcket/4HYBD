using System.Net.Http.Json;
using Microsoft.Extensions.Logging;
using Models.DTOs.AuthDtos;
using Models.Entities;
using Repositories.Interfaces;
using Services.Interfaces;

namespace Services.Services;

public class AuthService(
    IUserRepository userRepository,
    IPasswordService passwordService,
    ITokenService tokenService,
    IHttpClientFactory httpClientFactory,
    ILogger<AuthService> logger) : IAuthService
{
    private const string UserServiceClient = "user-service";

    public async Task<RegisterResultDto> RegisterAsync(string email, string password, string username)
    {
        var existingUser = await userRepository.GetByEmailAsync(email);
        if (existingUser != null)
            return new RegisterResultDto { Success = false, Error = "This email is already registered." };

        passwordService.CreatePassword(password, out byte[] hash, out byte[] salt);

        var newUser = new User
        {
            Uid = Guid.NewGuid(),
            Email = email,
            PasswordHash = hash,
            PasswordSalt = salt,
            CreationDate = DateTime.UtcNow
        };

        await userRepository.AddAsync(newUser);

        try
        {
            var client = httpClientFactory.CreateClient(UserServiceClient);
            var payload = new { uid = newUser.Uid, email = newUser.Email, username };
            await client.PostAsJsonAsync("/api/users", payload);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to create user profile in UserService for {Email}", email);
        }

        return new RegisterResultDto { Success = true };
    }

    public async Task<TokenResponseDto> LoginAsync(string email, string password)
    {
        var user = await userRepository.GetByEmailAsync(email)
            ?? throw new UnauthorizedAccessException("Email or password incorrect");

        if (!passwordService.VerifyPassword(password, user.PasswordHash, user.PasswordSalt))
            throw new UnauthorizedAccessException("Email or password incorrect");

        return new TokenResponseDto
        {
            AccessToken = await tokenService.GenerateToken(user.Uid)
        };
    }
}
