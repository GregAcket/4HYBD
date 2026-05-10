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

    private async Task<UserRole> GetUserRoleAsync(Guid userUid, UserRole fallback)
    {
        try
        {
            var client = httpClientFactory.CreateClient(UserServiceClient);
            var response = await client.GetFromJsonAsync<UserRoleDto>($"/api/users/{userUid}/role");
            if (response is not null && Enum.TryParse<UserRole>(response.Role, ignoreCase: true, out var parsed))
                return parsed;
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Could not fetch role for user {UserUid}, using AuthDB fallback", userUid);
        }
        return fallback;
    }

    private sealed record UserRoleDto(string Role);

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

    public async Task<RegisterResultDto> RegisterWithRoleAsync(string email, string password, string role)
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
            var username = email.Split('@')[0];
            var payload = new { uid = newUser.Uid, email = newUser.Email, username, role };
            await client.PostAsJsonAsync("/api/users", payload);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to create {Role} profile in UserService for {Email}", role, email);
        }

        return new RegisterResultDto { Success = true };
    }

    public async Task<TokenResponseDto> LoginAsync(string email, string password, string? deviceInfo = null, string? ipAddress = null)
    {
        var userDto = await userRepository.GetByEmailAsync(email) ??
            throw new UnauthorizedAccessException("Email or password incorrect");

        if (!passwordService.VerifyPassword(password, userDto.PasswordHash, userDto.PasswordSalt))
            throw new UnauthorizedAccessException("Email or password incorrect");

        var role = await GetUserRoleAsync(userDto.Uid, UserRole.User);
        var accessToken = await tokenService.GenerateToken(userDto.Uid, role);

        var session = await tokenService.CreateRefreshTokenSessionAsync(userDto.Uid, deviceInfo, ipAddress);

        return new TokenResponseDto
        {
            AccessToken = accessToken,
            SessionUid = session.SessionUid.ToString()
        };
    }

    public async Task<TokenResponseDto> RefreshTokenAsync(Guid sessionUid, string? ipAddress = null)
    {
        var session = await tokenService.ValidateSessionAsync(sessionUid)
            ?? throw new UnauthorizedAccessException("Invalid or expired session");

        if (ipAddress != null && session.IpAddress != null && session.IpAddress != ipAddress)
        {
            logger.LogWarning("RefreshToken: IP mismatch for session {SessionUid}. Expected {Expected}, got {Actual}. Session revoked.",
                sessionUid, session.IpAddress, ipAddress);
            session.IsRevoked = true;
            await tokenService.UpdateSessionAsync(session);
            throw new UnauthorizedAccessException("Session IP mismatch detected. Session has been revoked.");
        }

        _ = await userRepository.GetByUidAsync(session.UserUid)
            ?? throw new UnauthorizedAccessException("User not found");

        var role = await GetUserRoleAsync(session.UserUid, UserRole.User);
        var newAccessToken = await tokenService.GenerateToken(session.UserUid, role);

        var newSession = await tokenService.CreateRefreshTokenSessionAsync(
            session.UserUid,
            session.DeviceInfo,
            session.IpAddress
        );

        session.IsRevoked = true;
        await tokenService.UpdateSessionAsync(session);

        return new TokenResponseDto
        {
            AccessToken = newAccessToken,
            SessionUid = newSession.SessionUid.ToString()
        };
    }

    public async Task LogoutAsync(Guid sessionUid)
    {
        var session = await tokenService.ValidateSessionAsync(sessionUid);
        if (session == null)
            return;

        await tokenService.RevokeAllSessionsAsync(session.UserUid);
    }
}
