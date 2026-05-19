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

    public async Task<RegisterResultDto> RegisterAsync(string email, string password, string pseudo)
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


        // Créer le profil UserService EN PREMIER — si ça échoue, rien n'est persisté dans AuthDb
        try
        {
            var client = httpClientFactory.CreateClient(UserServiceClient);
            var payload = new { uid = newUser.Uid, email = newUser.Email, pseudo };
            var response = await client.PostAsJsonAsync("/api/users", payload);

            if (!response.IsSuccessStatusCode)
            {
                logger.LogError("UserService returned {Status} during registration for {Email}", response.StatusCode, email);
                return new RegisterResultDto { Success = false, Error = "Failed to create user profile." };
            }
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "UserService unreachable during registration for {Email}", email);
            return new RegisterResultDto { Success = false, Error = "Service temporarily unavailable. Please try again." };
        }

        await userRepository.AddAsync(newUser);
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
