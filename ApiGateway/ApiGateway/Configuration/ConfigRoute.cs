namespace ApiGateway.Configuration;

public static class ConfigRoute
{
    private const string MessagingServiceUrlKey = "MESSAGING_SERVICE_URL";

    public static List<ServiceRoute> GetRoutes() =>
    [
        new() { Path = "/api/auth",          TargetUrl = Env("AUTH_SERVICE_URL"),       RequiresAuth = false },
        new() { Path = "/api/users",         TargetUrl = Env("USER_SERVICE_URL"),       RequiresAuth = true  },
        new() { Path = "/api/media",         TargetUrl = Env(MessagingServiceUrlKey),   RequiresAuth = true  },
        new() { Path = "/api/messages",      TargetUrl = Env(MessagingServiceUrlKey),   RequiresAuth = true  },
        new() { Path = "/api/contacts",      TargetUrl = Env(MessagingServiceUrlKey),   RequiresAuth = true  },
        new() { Path = "/api/conversations", TargetUrl = Env(MessagingServiceUrlKey),   RequiresAuth = true  },
        new() { Path = "/api/stories",       TargetUrl = Env("STORY_SERVICE_URL"),      RequiresAuth = true  },
        // WebSocket SignalR — auth handled downstream via ?access_token query param
        new() { Path = "/hubs",              TargetUrl = Env(MessagingServiceUrlKey),   RequiresAuth = false },
    ];

    private static string Env(string key) =>
        Environment.GetEnvironmentVariable(key)
        ?? throw new InvalidOperationException($"{key} environment variable is not set.");
}