// src/app/game/game-canvas.component.ts
import { Component, ElementRef, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/api.service';
import { ensureDeviceId, getNickname, setNickname } from '../../core/player';
import { FormsModule } from '@angular/forms';

// Material
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { NicknameDialogComponent } from '../nickname-dialog/nickname-dialog/nickname-dialog';

type Obstacle = { x: number; y: number; w: number; h: number };

@Component({
  selector: 'app-game-canvas',
  standalone: true,
  imports: [CommonModule, FormsModule,
    MatButtonModule, MatSnackBarModule, MatIconModule, MatCardModule, MatDialogModule],
  template: `
  <mat-card class="wrap">
    <div class="hud">
      <div class="hud-left">
        <button mat-stroked-button color="primary" (click)="openNickModal()">
          <mat-icon>account_circle</mat-icon>
          <span class="ms-6">{{nickname || 'Nickname ayarla'}}</span>
        </button>
      </div>

      <div class="hud-mid">
        <div class="chip">Score: <strong>{{score}}</strong></div>
        <div class="chip">Obstacles: <strong>{{passed}}</strong></div>
      </div>

      <div class="hud-right">
        <button mat-flat-button color="primary" (click)="start()" [disabled]="running">
          <mat-icon>play_arrow</mat-icon> Başlat
        </button>
        <button mat-stroked-button color="warn" (click)="reset()" [disabled]="running">
          <mat-icon>restart_alt</mat-icon> Sıfırla
        </button>
      </div>
    </div>

    <canvas #cv width="800" height="450" (click)="jump()"></canvas>
    <div class="hint">Tıkla veya boşluk: zıpla</div>
  </mat-card>
  `,
  styles: [`
    .wrap{display:flex;flex-direction:column;gap:12px;align-items:center;padding:12px}
    .hud{width:800px;display:flex;align-items:center;justify-content:space-between;gap:12px}
    .hud-left,.hud-right{display:flex;gap:8px;align-items:center}
    .hud-mid{display:flex;gap:8px}
    .chip{background:#f1f5f9;border:1px solid #e2e8f0;border-radius:16px;padding:4px 10px}
    canvas{border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc}
    .hint{font-size:12px;color:#667085}
    .ms-6{margin-left:6px}
    @media (max-width: 860px){
      .hud{width:100%}
      canvas{width:100%}
    }
  `]
})
export class GameCanvasComponent implements OnInit, OnDestroy {
  @ViewChild('cv', { static: true }) cvRef!: ElementRef<HTMLCanvasElement>;
  private ctx!: CanvasRenderingContext2D;
  private rafId: number | null = null;
  private lastTs = 0;

  private gravity = 1500;
  private jumpVel = -600;
  private ballX = 120;
  private ballY = 200;
  private vy = 0;
  private groundY = 400;
  private radius = 18;

  private obstacles: Obstacle[] = [];
  private spawnTimer = 0;
  private spawnEvery = 1.8;
  private speed = 220;

  running = false;
  gameOver = false;
  score = 0;
  passed = 0;
  collisions = 0;
  private startTime = 0;

  nickname = '';

  private snack = inject(MatSnackBar);
  private dialog = inject(MatDialog);

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    const cv = this.cvRef.nativeElement;
    this.ctx = cv.getContext('2d')!;
    window.addEventListener('keydown', this.onKey);
    ensureDeviceId();
    this.nickname = getNickname();
    this.drawScene(0);
  }
  ngOnDestroy(): void {
    window.removeEventListener('keydown', this.onKey);
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }

  private onKey = (e: KeyboardEvent) => {
    if (e.code === 'Space') {
      e.preventDefault();
      if (!this.running) this.start(); else this.jump();
    }
  };

  openNickModal(){
    const ref = this.dialog.open(NicknameDialogComponent, { width: '380px' });
    ref.componentInstance.setInitial(this.nickname);
    ref.afterClosed().subscribe(val=>{
      if (!val) return;
      this.nickname = val;
      setNickname(this.nickname);
      this.snack.open('Nickname kaydedildi', 'Kapat', { duration: 1200 });
    });
  }

  // saveNickname() {
  //   const n = (this.nickname || '').trim();
  //   this.nickname = n.slice(0, 20);
  //   setNickname(this.nickname);
  //   this.nicknameSaved = true;
  //   setTimeout(()=> this.nicknameSaved = false, 1200);
  // }

  start() {
    if (this.running) return;
    this.reset();
    this.running = true;
    this.gameOver = false;
    this.startTime = performance.now();
    this.lastTs = performance.now();
    this.loop(this.lastTs);
  }

  reset() {
    this.running = false;
    this.gameOver = false;
    this.ballY = 200;
    this.vy = 0;
    this.obstacles = [];
    this.spawnTimer = 0;
    this.score = 0;
    this.passed = 0;
    this.collisions = 0;
    this.drawScene(0);
  }

  jump() {
    if (!this.running) return;
    this.vy = this.jumpVel;
  }

  private loop = (ts: number) => {
    const dt = (ts - this.lastTs) / 1000;
    this.lastTs = ts;
    this.update(dt);
    this.drawScene(dt);
    if (!this.gameOver) this.rafId = requestAnimationFrame(this.loop);
  };

  private update(dt: number) {
    this.vy += this.gravity * dt;
    this.ballY += this.vy * dt;

    if (this.ballY + this.radius >= this.groundY) { this.ballY = this.groundY - this.radius; this.vy = 0; }
    if (this.ballY - this.radius <= 0) { this.ballY = this.radius; this.vy = 0; }

    this.spawnTimer += dt;
    if (this.spawnTimer >= this.spawnEvery) {
      this.spawnTimer = 0;
      const h = 40 + Math.random() * 120;
      const y = this.groundY - h;
      this.obstacles.push({ x: 800, y, w: 28, h });
    }

    for (const o of this.obstacles) o.x -= this.speed * dt;

    for (const o of this.obstacles) {
      const passedNow = (o.x + o.w) < this.ballX && !((o as any)._counted);
      if (passedNow) { (o as any)._counted = true; this.passed++; this.score += 10; }
      if (this.intersects(o)) { this.collisions++; this.finish(); break; }
    }
    this.obstacles = this.obstacles.filter(o => o.x + o.w > 0);
  }

  private intersects(o: Obstacle) {
    const nx = Math.max(o.x, Math.min(this.ballX, o.x + o.w));
    const ny = Math.max(o.y, Math.min(this.ballY, o.y + o.h));
    const dx = this.ballX - nx, dy = this.ballY - ny;
    return (dx*dx + dy*dy) <= (this.radius * this.radius);
  }

  private drawScene(_: number) {
    const ctx = this.ctx, cv = this.cvRef.nativeElement;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.strokeStyle = '#e5e7eb';
    ctx.beginPath(); ctx.moveTo(0, this.groundY + 0.5); ctx.lineTo(cv.width, this.groundY + 0.5); ctx.stroke();
    ctx.fillStyle = '#1976d2';
    ctx.beginPath(); ctx.arc(this.ballX, this.ballY, this.radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff9800';
    for (const o of this.obstacles) ctx.fillRect(o.x, o.y, o.w, o.h);
  }

  private async finish() {
    this.gameOver = true;
    this.running = false;
    if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; }

    const durationSec = (performance.now() - this.startTime) / 1000;
    const deviceId = ensureDeviceId();
    const nick = this.nickname || undefined;

    this.api.submitRun({
      deviceId,
      nickname: nick,
      score: this.score,
      obstaclesCleared: this.passed,
      durationSec,
      collisions: this.collisions
    }).subscribe(()=> {
      this.snack.open('Skor kaydedildi', 'Kapat', { duration: 1200 });
    });
  }
}
