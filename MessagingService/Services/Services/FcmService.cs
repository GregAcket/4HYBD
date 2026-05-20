using FirebaseAdmin;
using FirebaseAdmin.Messaging;
using Google.Apis.Auth.OAuth2;
using Microsoft.Extensions.Logging;
using Services.Interfaces;

namespace Services.Services;

public class FcmService : IFcmService
{
    private static readonly object _initLock = new();
    private static bool _initialized;

    private readonly ILogger<FcmService> _logger;

    public FcmService(ILogger<FcmService> logger)
    {
        _logger = logger;

        lock (_initLock)
        {
            if (_initialized) return;
            _initialized = true;

            var credPath = Environment.GetEnvironmentVariable("FIREBASE_CREDENTIALS_PATH");
            if (string.IsNullOrEmpty(credPath))
            {
                _logger.LogWarning("FCM désactivé : FIREBASE_CREDENTIALS_PATH non défini.");
                return;
            }
            if (!File.Exists(credPath))
            {
                _logger.LogWarning("FCM désactivé : fichier credentials introuvable à {Path}.", credPath);
                return;
            }

            FirebaseApp.Create(new AppOptions
            {
                Credential = GoogleCredential.FromFile(credPath)
            });
            _logger.LogInformation("Firebase initialisé depuis {Path}.", credPath);
        }
    }

    public async Task SendAsync(IEnumerable<string> tokens, string title, string body, Dictionary<string, string>? data = null)
    {
        if (FirebaseApp.DefaultInstance is null)
        {
            _logger.LogWarning("FCM ignoré ({Title}) : Firebase non initialisé.", title);
            return;
        }

        var tokenList = tokens.Where(t => !string.IsNullOrEmpty(t)).Distinct().ToList();
        if (tokenList.Count == 0)
        {
            _logger.LogDebug("FCM ignoré ({Title}) : aucun token destinataire.", title);
            return;
        }

        _logger.LogInformation("FCM envoi '{Title}' → {Count} destinataire(s).", title, tokenList.Count);

        var message = new MulticastMessage
        {
            Tokens = tokenList,
            Notification = new Notification { Title = title, Body = body },
            Data = data
        };

        var result = await FirebaseMessaging.DefaultInstance.SendEachForMulticastAsync(message);
        _logger.LogInformation("FCM résultat : {Success} succès, {Failure} échec(s).",
            result.SuccessCount, result.FailureCount);

        foreach (var resp in result.Responses.Where(r => !r.IsSuccess))
            _logger.LogWarning("FCM token rejeté : {Error}", resp.Exception?.Message);
    }
}
