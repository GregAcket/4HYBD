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

    public async Task<TokenResponseDto> LoginAsync(string email, string password, string? deviceInfo = null, string? ipAddress = null)
    {
        var user = await userRepository.GetByEmailAsync(email)
            ?? throw new UnauthorizedAccessException("Email or password incorrect");

        if (!passwordService.VerifyPassword(password, user.PasswordHash, user.PasswordSalt))
            throw new UnauthorizedAccessException("Email or password incorrect");

        var accessToken = await tokenService.GenerateToken(user.Uid);
        var session = await tokenService.CreateRefreshTokenSessionAsync(user.Uid, deviceInfo, ipAddress);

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
            logger.LogWarning("RefreshToken: IP mismatch for session {SessionUid}. Session revoked.", sessionUid);
            session.IsRevoked = true;
            await tokenService.UpdateSessionAsync(session);
            throw new UnauthorizedAccessException("Session IP mismatch detected. Session has been revoked.");
        }

        _ = await userRepository.GetByUidAsync(session.UserUid)
            ?? throw new UnauthorizedAccessException("User not found");

        var newAccessToken = await tokenService.GenerateToken(session.UserUid);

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
