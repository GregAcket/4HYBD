using System.Net.WebSockets;
using ApiGateway.Configuration;

namespace ApiGateway.Middleware;

public class ReverseProxyMiddleware(RequestDelegate next, IHttpClientFactory httpClientFactory)
{
    private static readonly List<ServiceRoute> _routes = ConfigRoute.GetRoutes();

    public async Task InvokeAsync(HttpContext context)
    {
        var path = context.Request.Path.Value ?? "";

        // Trouver la route correspondante (du plus spécifique au plus général)
        var route = _routes
            .OrderByDescending(r => r.Path.Length)
            .FirstOrDefault(r => path.StartsWith(r.Path, StringComparison.OrdinalIgnoreCase));

        if (route is null)
        {
            context.Response.StatusCode = StatusCodes.Status404NotFound;
            await context.Response.WriteAsync("No route found.");
            return;
        }

        // Si la route requiert auth pour cette méthode et que l'user n'est pas authentifié
        if (route.IsAuthRequired(context.Request.Method) && !(context.User.Identity?.IsAuthenticated ?? false))
        {
            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
            return;
        }

        if (context.WebSockets.IsWebSocketRequest)
        {
            await ForwardWebSocketAsync(context, route.TargetUrl);
            return;
        }

        await ForwardRequestAsync(context, route.TargetUrl);
    }

    private async Task ForwardRequestAsync(HttpContext context, string targetBaseUrl)
    {
        var httpClient = httpClientFactory.CreateClient("proxy");

        // Construire l'URL cible
        var targetUri = new Uri(targetBaseUrl.TrimEnd('/') + context.Request.Path + context.Request.QueryString);

        // Copier la requête
        var requestMessage = new HttpRequestMessage
        {
            Method = new HttpMethod(context.Request.Method),
            RequestUri = targetUri,
        };

        // Copie le body 
        if (context.Request.ContentLength > 0
            || context.Request.Headers.TransferEncoding.Count > 0
            || context.Request.ContentType is not null)
        {
            requestMessage.Content = new StreamContent(context.Request.Body);
            if (context.Request.ContentType is not null)
                requestMessage.Content.Headers.ContentType =
                    System.Net.Http.Headers.MediaTypeHeaderValue.Parse(context.Request.ContentType);
        }

        // Copie les headers (sauf ceux gérés par HttpClient)
        foreach (var (key, value) in context.Request.Headers)
        {
            if (key.StartsWith("Content-", StringComparison.OrdinalIgnoreCase)) continue;
            requestMessage.Headers.TryAddWithoutValidation(key, value.ToArray());
        }

        // Ajoute un header pour que les services sachent que la requête vient du gateway
        if (context.User.Identity?.IsAuthenticated == true)
        {
            requestMessage.Headers.TryAddWithoutValidation(
                "X-User-Id",
                context.User.FindFirst("sub")?.Value ?? "");
        }

        try
        {
            var response = await httpClient.SendAsync(
                requestMessage,
                HttpCompletionOption.ResponseHeadersRead,
                context.RequestAborted);

            // Copie la réponse
            context.Response.StatusCode = (int)response.StatusCode;

            // Transfer-Encoding et Content-Length sont gérés par ASP.NET Core —
            // les forwarder causerait un body mal-encodé vu par Nginx
            var skipHeaders = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
            {
                "Transfer-Encoding", "Content-Length", "Keep-Alive", "Connection"
            };

            foreach (var (key, value) in response.Headers)
                if (!skipHeaders.Contains(key))
                    context.Response.Headers.TryAdd(key, value.ToArray());

            foreach (var (key, value) in response.Content.Headers)
                if (!skipHeaders.Contains(key))
                    context.Response.Headers.TryAdd(key, value.ToArray());

            await response.Content.CopyToAsync(context.Response.Body);
        }
        catch (HttpRequestException)
        {
            context.Response.StatusCode = StatusCodes.Status502BadGateway;
            await context.Response.WriteAsync("Downstream service unavailable.");
        }
        catch (TaskCanceledException)
        {
            if (context.RequestAborted.IsCancellationRequested) return;
            context.Response.StatusCode = StatusCodes.Status504GatewayTimeout;
            await context.Response.WriteAsync("Downstream service timed out.");
        }
    }

    private static async Task ForwardWebSocketAsync(HttpContext context, string targetBaseUrl)
    {
        // Construire l'URI WebSocket cible (http→ws, https→wss)
        var baseUri = new Uri(targetBaseUrl.TrimEnd('/'));
        var wsScheme = baseUri.Scheme.Equals("https", StringComparison.OrdinalIgnoreCase) ? "wss" : "ws";
        var targetUri = new UriBuilder(wsScheme, baseUri.Host, baseUri.Port,
            context.Request.Path, context.Request.QueryString.ToString()).Uri;

        using var downstream = new ClientWebSocket();

        // Copie les headers pertinents vers le downstream (exclure les headers de negotiation WS)
        var skipWsHeaders = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "Connection", "Upgrade", "Sec-WebSocket-Key", "Sec-WebSocket-Version",
            "Sec-WebSocket-Extensions", "Sec-WebSocket-Accept", "Host"
        };

        foreach (var (key, value) in context.Request.Headers)
        {
            if (skipWsHeaders.Contains(key)) continue;
            try { downstream.Options.SetRequestHeader(key, value.ToString()); }
            catch { /* Certains headers système ne peuvent pas être définis */ }
        }

        try
        {
            await downstream.ConnectAsync(targetUri, context.RequestAborted);
        }
        catch (WebSocketException)
        {
            context.Response.StatusCode = StatusCodes.Status502BadGateway;
            return;
        }

        using var client = await context.WebSockets.AcceptWebSocketAsync();

        using var cts = CancellationTokenSource.CreateLinkedTokenSource(context.RequestAborted);

        var upstreamToDownstream = TunnelAsync(client, downstream, cts);
        var downstreamToUpstream = TunnelAsync(downstream, client, cts);

        await Task.WhenAny(upstreamToDownstream, downstreamToUpstream);
        await cts.CancelAsync();
        await Task.WhenAll(upstreamToDownstream, downstreamToUpstream);
    }

    private static async Task TunnelAsync(WebSocket source, WebSocket destination, CancellationTokenSource cts)
    {
        var buffer = new byte[8192];
        try
        {
            while (source.State == WebSocketState.Open && destination.State == WebSocketState.Open)
            {
                var result = await source.ReceiveAsync(buffer, cts.Token);

                if (result.MessageType == WebSocketMessageType.Close)
                {
                    if (destination.State == WebSocketState.Open)
                        await destination.CloseOutputAsync(
                            result.CloseStatus ?? WebSocketCloseStatus.NormalClosure,
                            result.CloseStatusDescription,
                            CancellationToken.None);
                    return;
                }

                await destination.SendAsync(
                    new ArraySegment<byte>(buffer, 0, result.Count),
                    result.MessageType,
                    result.EndOfMessage,
                    cts.Token);
            }
        }
        catch (OperationCanceledException) { /* tunnel annulé normalement */ }
        catch (WebSocketException) { /* connexion fermée par l'un des côtés */ }
    }
}