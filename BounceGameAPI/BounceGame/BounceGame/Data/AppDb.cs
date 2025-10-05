using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;

namespace BounceGame.Api.Data;

public class AppDb : DbContext
{
    public AppDb(DbContextOptions<AppDb> options) : base(options) { }
    public DbSet<Player> Players => Set<Player>();
    public DbSet<GameRun> GameRuns => Set<GameRun>();
}

public class Player
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string DeviceId { get; set; } = default!; // anonymous cihaz id (localStorage)
    public string? Nickname { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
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
