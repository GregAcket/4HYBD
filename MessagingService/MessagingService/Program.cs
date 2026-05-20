using System.Globalization;
using System.Reflection;
using System.Text;
using System.Text.Json.Serialization;
using Data;
using DotNetEnv;
using MessagingService;
using MessagingService.Hubs;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Repositories.Interfaces;
using Repositories.Repositories;
using Services.Interfaces;
using Swashbuckle.AspNetCore.Filters;

#region Main

Env.Load("../.env");

var builder = WebApplication.CreateBuilder(args);

builder.ConfigureApplication();
builder.ConfigureServices();

var app = builder.Build();

await app.ApplyMigrationsAsync();

app.ConfigureMiddleWares();

await app.RunAsync();

#endregion


namespace MessagingService
{
    #region Application

    public static class ApplicationConfiguration
    {
        public static void ConfigureApplication(this WebApplicationBuilder builder)
        {
            const string CULTURE = "fr-FR";

            CultureInfo.DefaultThreadCurrentCulture = new(CULTURE);
            CultureInfo.DefaultThreadCurrentUICulture = new(CULTURE);
            CultureInfo.CurrentCulture = new(CULTURE);
            CultureInfo.CurrentUICulture = new(CULTURE);
        }
    }

    #endregion

    #region Services

    public static class ServiceConfiguration
    {
        public static void ConfigureServices(this WebApplicationBuilder builder)
        {
            builder.Services.AddAuthorization();

            builder.Services.AddCors(o =>
            {
                var allowedOrigins = builder.Configuration
                    .GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
                o.AddPolicy("HubPolicy", policy =>
                    policy.WithOrigins(allowedOrigins)
                          .AllowAnyMethod()
                          .AllowAnyHeader()
                          .AllowCredentials());
            });

            builder.Services.AddControllers()
                .AddJsonOptions(o =>
                {
                    o.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
                    o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
                });

            // EF DbContext
            var dbConnection = Environment.GetEnvironmentVariable("MESSAGING_DB")
                ?? throw new InvalidOperationException("MESSAGING_DB environment variable is not set.");

            builder.Services.AddDbContext<MessagingContext>(o =>
            {
                o.UseSqlServer(dbConnection,
                    sqlOptions => sqlOptions.MigrationsAssembly("Data"));
            });

            // JWT Bearer — avec extraction du token depuis la query string pour SignalR
            var jwtKey = Environment.GetEnvironmentVariable("JWT_KEY")
                ?? throw new InvalidOperationException("JWT_KEY environment variable is not set.");
            var jwtIssuer = Environment.GetEnvironmentVariable("JWT_ISSUER")
                ?? throw new InvalidOperationException("JWT_ISSUER environment variable is not set.");
            var jwtAudience = Environment.GetEnvironmentVariable("JWT_AUDIENCE")
                ?? throw new InvalidOperationException("JWT_AUDIENCE environment variable is not set.");

            builder.Services
                .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
                .AddJwtBearer(options =>
                {
                    options.RequireHttpsMetadata = false;
                    options.SaveToken = false;
                    options.MapInboundClaims = false;
                    options.TokenValidationParameters = new TokenValidationParameters
                    {
                        ValidateIssuer = true,
                        ValidateAudience = true,
                        ValidateLifetime = true,
                        ValidateIssuerSigningKey = true,
                        ValidIssuer = jwtIssuer,
                        ValidAudience = jwtAudience,
                        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
                    };
                    // SignalR envoie le token en query string car les WebSockets ne supportent pas les headers
                    options.Events = new JwtBearerEvents
                    {
                        OnMessageReceived = context =>
                        {
                            var accessToken = context.Request.Query["access_token"];
                            var path = context.HttpContext.Request.Path;
                            if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/hubs"))
                                context.Token = accessToken;
                            return Task.CompletedTask;
                        }
                    };
                });


            // SignalR — utilise le claim "sub" comme identifiant utilisateur
            builder.Services.AddSignalR();
            builder.Services.AddSingleton<IUserIdProvider, UserIdProvider>();

            // Swagger
            builder.Services.AddEndpointsApiExplorer();
            builder.Services.AddSwaggerGen(c =>
            {
                c.SwaggerDoc("v1", new OpenApiInfo { Title = "MessagingService", Version = "v1" });
                string xmlFile = $"{Assembly.GetExecutingAssembly().GetName().Name}.xml";
                string xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFile);
                c.IncludeXmlComments(xmlPath);

                c.AddSecurityDefinition("oauth2", new OpenApiSecurityScheme
                {
                    In = ParameterLocation.Header,
                    Name = "Authorization",
                    Type = SecuritySchemeType.ApiKey
                });
                c.OperationFilter<SecurityRequirementsOperationFilter>();
            });

            // DI
            builder.Services.AddScoped<IContactRepository, ContactRepository>();
            builder.Services.AddScoped<IConversationRepository, ConversationRepository>();
            builder.Services.AddScoped<IMessageRepository, MessageRepository>();
            builder.Services.AddScoped<IContactService, Services.Services.ContactService>();
            builder.Services.AddScoped<IConversationService, Services.Services.ConversationService>();
            builder.Services.AddScoped<IMessageService, Services.Services.MessageService>();

            var userServiceUrl = Environment.GetEnvironmentVariable("USER_SERVICE_URL")
                ?? throw new InvalidOperationException("USER_SERVICE_URL environment variable is not set.");
            builder.Services.AddHttpClient<IUserTokenClient, Services.Services.UserTokenClient>(c =>
                c.BaseAddress = new Uri(userServiceUrl));
            builder.Services.AddSingleton<IFcmService, Services.Services.FcmService>();
        }
    }

    #endregion

    #region UserIdProvider

    public class UserIdProvider : IUserIdProvider
    {
        public string? GetUserId(HubConnectionContext connection)
            => connection.User.FindFirst("sub")?.Value;
    }

    #endregion

    #region Migrations

    public static class MigrationExtensions
    {
        public static async Task ApplyMigrationsAsync(this WebApplication app)
        {
            using var scope = app.Services.CreateScope();
            var context = scope.ServiceProvider.GetRequiredService<MessagingContext>();
            await context.Database.MigrateAsync();
        }
    }

    #endregion

    #region Middlewares

    public static class MiddleWareConfiguration
    {
        public static void ConfigureMiddleWares(this WebApplication app)
        {
            app.UseSwagger();
            app.UseSwaggerUI();

            // Fichiers media servis depuis le volume de stockage (/media/{userUid}/{fileName})
            var storagePath = Environment.GetEnvironmentVariable("STORAGE_PATH") ?? "/storage";
            Directory.CreateDirectory(storagePath);
            app.UseStaticFiles(new StaticFileOptions
            {
                FileProvider = new PhysicalFileProvider(storagePath),
                RequestPath = "/media"
            });

            app.UseCors("HubPolicy");

            app.UseAuthentication();
            app.UseAuthorization();

            app.MapControllers();
            app.MapHub<ChatHub>("/hubs/chat");
        }
    }

    #endregion
}
