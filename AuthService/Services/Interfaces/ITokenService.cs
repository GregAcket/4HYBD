using Models.Entities;

namespace Services.Interfaces;

public interface ITokenService
{
    Task<string> GenerateToken(Guid userUid);
    string GenerateRefreshToken();
    string GenerateEmailToken();
    Task<RefreshTokenSession> CreateRefreshTokenSessionAsync(Guid userUid, string? deviceInfo = null, string? ipAddress = null);
    Task<RefreshTokenSession?> ValidateSessionAsync(Guid sessionUid);
    Task UpdateSessionAsync(RefreshTokenSession session);
    Task RevokeAllSessionsAsync(Guid userUid);
}
