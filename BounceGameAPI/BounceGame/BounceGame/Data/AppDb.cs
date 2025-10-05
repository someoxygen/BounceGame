using Microsoft.EntityFrameworkCore;

namespace BounceGame.Api.Data;

public class AppDb : DbContext
{
    public AppDb(DbContextOptions<AppDb> options) : base(options) { }

    public DbSet<Player> Players => Set<Player>();
    public DbSet<GameRun> GameRuns => Set<GameRun>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<Player>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.DeviceId).IsUnique();
            e.Property(x => x.DeviceId).HasMaxLength(64).IsRequired();
            e.Property(x => x.Nickname).HasMaxLength(40);
            e.Property(x => x.CreatedAt).HasDefaultValueSql("NOW()");
        });

        b.Entity<GameRun>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasOne(x => x.Player)
                .WithMany(x => x.Runs)
                .HasForeignKey(x => x.PlayerId)
                .OnDelete(DeleteBehavior.Cascade);
            e.Property(x => x.Score).IsRequired();
            e.Property(x => x.ObstaclesCleared).HasDefaultValue(0);
            e.Property(x => x.DurationSec).HasPrecision(14, 3);
            e.Property(x => x.Collisions).HasDefaultValue(0);
            e.Property(x => x.CreatedAt).HasDefaultValueSql("NOW()");
        });
    }
}

public class Player
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string DeviceId { get; set; } = default!;
    public string? Nickname { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<GameRun> Runs { get; set; } = new();
}

public class GameRun
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid PlayerId { get; set; }
    public Player Player { get; set; } = default!;

    public int Score { get; set; }
    public int ObstaclesCleared { get; set; }
    public double DurationSec { get; set; }
    public int Collisions { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
