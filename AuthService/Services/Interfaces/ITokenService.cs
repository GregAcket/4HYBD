namespace Services.Interfaces;

public interface ITokenService
{
    Task<string> GenerateToken(Guid userUid);
}
