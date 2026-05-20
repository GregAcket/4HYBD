namespace Services.Interfaces;

public interface IUserTokenClient
{
    Task<IReadOnlyDictionary<Guid, string>> GetTokensAsync(IEnumerable<Guid> userIds, string? authToken);
    Task<string?> GetPseudoAsync(Guid userId, string? authToken);
}
