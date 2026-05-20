using System.Net.Http.Headers;
using System.Net.Http.Json;
using Microsoft.Extensions.Logging;
using Services.Interfaces;

namespace Services.Services;

public class UserTokenClient(HttpClient httpClient, ILogger<UserTokenClient> logger) : IUserTokenClient
{
    public async Task<IReadOnlyDictionary<Guid, string>> GetTokensAsync(IEnumerable<Guid> userIds, string? authToken)
    {
        var ids = userIds.Distinct().ToList();
        if (ids.Count == 0) return new Dictionary<Guid, string>();

        if (string.IsNullOrEmpty(authToken))
        {
            logger.LogWarning("UserTokenClient : authToken manquant, appel ignoré.");
            return new Dictionary<Guid, string>();
        }

        var query = string.Join("&", ids.Select(id => $"ids={id}"));
        var request = new HttpRequestMessage(HttpMethod.Get,
            $"/api/users/internal/device-tokens?{query}");
        request.Headers.Authorization = AuthenticationHeaderValue.Parse(authToken);

        try
        {
            var response = await httpClient.SendAsync(request);
            response.EnsureSuccessStatusCode();

            var result = await response.Content.ReadFromJsonAsync<Dictionary<Guid, string>>();
            var count = result?.Count ?? 0;
            logger.LogInformation("UserTokenClient : {Found}/{Total} token(s) récupéré(s).", count, ids.Count);
            return result ?? new Dictionary<Guid, string>();
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "UserTokenClient : échec de la récupération des tokens depuis UserService.");
            return new Dictionary<Guid, string>();
        }
    }

    public async Task<string?> GetPseudoAsync(Guid userId, string? authToken)
    {
        if (string.IsNullOrEmpty(authToken)) return null;

        var request = new HttpRequestMessage(HttpMethod.Get, $"/api/users/internal?ids={userId}");
        request.Headers.Authorization = AuthenticationHeaderValue.Parse(authToken);

        try
        {
            var response = await httpClient.SendAsync(request);
            response.EnsureSuccessStatusCode();
            var profiles = await response.Content.ReadFromJsonAsync<List<UserProfileDto>>();
            return profiles?.FirstOrDefault()?.Pseudo;
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "UserTokenClient : échec de la récupération du pseudo pour {UserId}", userId);
            return null;
        }
    }

    private sealed record UserProfileDto(string? Pseudo);
}
