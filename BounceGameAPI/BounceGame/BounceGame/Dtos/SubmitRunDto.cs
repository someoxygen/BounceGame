namespace BounceGame.Api.Dtos;

public record SubmitRunDto(
    string DeviceId,
    string? Nickname,
    int Score,
    int ObstaclesCleared,
    double DurationSec,
    int Collisions
);
