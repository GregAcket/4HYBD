using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Data;

public class MessagingContextFactory : IDesignTimeDbContextFactory<MessagingContext>
{
    public MessagingContext CreateDbContext(string[] args)
    {
        var connectionString = Environment.GetEnvironmentVariable("MESSAGING_DB")
            ?? "Server=localhost,1435;Database=MessagingDb;User Id=sa;Password=ca7f73e3-2dc5-4c23-ae30-cc707be69045;TrustServerCertificate=True;";

        var options = new DbContextOptionsBuilder<MessagingContext>()
            .UseSqlServer(connectionString, o => o.MigrationsAssembly("Data"))
            .Options;

        return new MessagingContext(options);
    }
}
