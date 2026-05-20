namespace Services.Interfaces;

public interface IFcmService
{
    Task SendAsync(IEnumerable<string> tokens, string title, string body, Dictionary<string, string>? data = null);
}
