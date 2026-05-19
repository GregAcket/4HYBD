using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MessagingService.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class MediaController : ControllerBase
{
    private static readonly HashSet<string> AllowedMime = new(StringComparer.OrdinalIgnoreCase)
    {
        "image/jpeg", "image/png", "image/gif", "image/webp",
        "video/mp4", "video/webm", "video/quicktime"
    };

    private static readonly Dictionary<string, string> Extensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ["image/jpeg"] = ".jpg",
        ["image/png"]  = ".png",
        ["image/gif"]  = ".gif",
        ["image/webp"] = ".webp",
        ["video/mp4"]  = ".mp4",
        ["video/webm"] = ".webm",
        ["video/quicktime"] = ".mov"
    };

    private Guid CurrentUserUid => Guid.TryParse(User.FindFirst("sub")?.Value, out var uid) ? uid : Guid.Empty;

    /// <summary>Upload d'une image ou vidéo (max 50 Mo). Retourne l'URL publique du fichier.</summary>
    [HttpPost]
    [RequestSizeLimit(50 * 1024 * 1024)]
    [RequestFormLimits(MultipartBodyLengthLimit = 50 * 1024 * 1024)]
    [ProducesResponseType(typeof(object), 200)]
    [ProducesResponseType(400)]
    public async Task<IActionResult> Upload(IFormFile file)
    {
        if (file is null || file.Length == 0)
            return BadRequest(new { error = "Aucun fichier fourni." });

        if (!AllowedMime.Contains(file.ContentType))
            return BadRequest(new { error = "Type de fichier non supporté. Images et vidéos uniquement." });

        var basePath = Environment.GetEnvironmentVariable("STORAGE_PATH") ?? "/storage";
        var userDir = Path.Combine(basePath, CurrentUserUid.ToString());
        Directory.CreateDirectory(userDir);

        var ext = Extensions[file.ContentType];
        var fileName = $"{Guid.NewGuid()}{ext}";
        var filePath = Path.Combine(userDir, fileName);

        await using var stream = System.IO.File.Create(filePath);
        await file.CopyToAsync(stream);

        return Ok(new { url = $"/media/{CurrentUserUid}/{fileName}" });
    }
}
