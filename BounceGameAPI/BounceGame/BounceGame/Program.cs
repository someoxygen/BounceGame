using BounceGame.Api.Data;
using BounceGame.Api.Dtos;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddDbContext<AppDb>(opt =>
    opt.UseNpgsql(builder.Configuration.GetConnectionString("Pg")));

builder.Services.AddCors(opt =>
{
    opt.AddDefaultPolicy(p =>
        p.WithOrigins("http://localhost:4200")
         .AllowAnyHeader()
         .AllowAnyMethod());
});

var app = builder.Build();

app.UseCors();
app.UseSwagger();
app.UseSwaggerUI();

app.MapGet("/health", () => "ok");

// Run gönder (skor kaydet)
app.MapPost("/runs", async (SubmitRunDto dto, AppDb db) =>
{
    var player = await db.Players.FirstOrDefaultAsync(p => p.DeviceId == dto.DeviceId);
    if (player is null)
    {
        player = new Player { DeviceId = dto.DeviceId, Nickname = dto.Nickname };
        db.Players.Add(player);
        await db.SaveChangesAsync();
    }
    else if (!string.IsNullOrWhiteSpace(dto.Nickname) && player.Nickname != dto.Nickname)
    {
        player.Nickname = dto.Nickname;
        await db.SaveChangesAsync();
    }

    var run = new GameRun
    {
        PlayerId = player.Id,
        Score = dto.Score,
        ObstaclesCleared = dto.ObstaclesCleared,
        DurationSec = dto.DurationSec,
        Collisions = dto.Collisions
    };

    db.GameRuns.Add(run);
    await db.SaveChangesAsync();
    return Results.Created($"/runs/{run.Id}", new { run.Id });
});

// Top 20 leaderboard (nickname veya deviceId)
app.MapGet("/leaderboard", async (AppDb db) =>
{
    var list = await db.GameRuns
        .Include(r => r.Player)
        .OrderByDescending(r => r.Score)
        .ThenBy(r => r.DurationSec)
        .Take(20)
        .Select(r => new {
            r.Id,
            r.Score,
            r.ObstaclesCleared,
            r.DurationSec,
            r.CreatedAt,
            Nickname = r.Player.Nickname ?? "",
            DeviceId = r.Player.DeviceId
        })
        .ToListAsync();
    return Results.Ok(list);
});

// Cihaz özel istatistik
app.MapGet("/stats/{deviceId}", async (string deviceId, AppDb db) =>
{
    var runs = await db.GameRuns.Include(r => r.Player)
        .Where(r => r.Player.DeviceId == deviceId)
        .OrderByDescending(r => r.CreatedAt)
        .ToListAsync();

    if (runs.Count == 0) return Results.Ok(new { total = 0 });

    var best = runs.Max(r => r.Score);
    var avg = runs.Average(r => r.Score);
    return Results.Ok(new { total = runs.Count, best, avg });
});

app.Run();
