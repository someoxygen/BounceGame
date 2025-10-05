// src/app/leaderboard/leaderboard.component.ts
import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../core/api.service';
import { DEVICE_KEY } from '../core/player';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';

type Row = {
  id: string;
  score: number;
  obstaclesCleared: number;
  durationSec: number;
  createdAt: string;
  nickname: string;
  deviceId: string;
};

@Component({
  selector: 'app-leaderboard',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule, MatPaginatorModule, MatSortModule,
    MatIconModule, MatCardModule, MatChipsModule
  ],
  template: `
  <mat-card class="board">
    <div class="header">
      <h2>🏆 Leaderboard</h2>
      <mat-chip-set>
        <mat-chip color="primary" selected>Top 20 (server)</mat-chip>
        <mat-chip *ngIf="myId">Senin cihazın: {{myId | slice:0:8}}</mat-chip>
      </mat-chip-set>
    </div>

    <div class="table-wrap">
      <table mat-table [dataSource]="data" matSort matSortActive="score" matSortDirection="desc" class="mat-elevation-z1">

        <!-- Rank sütunu (emoji/top3) -->
        <ng-container matColumnDef="rank">
          <th mat-header-cell *matHeaderCellDef>#</th>
          <td mat-cell *matCellDef="let row; let i = index">
            <ng-container [ngSwitch]="i">
              <span *ngSwitchCase="0">🥇</span>
              <span *ngSwitchCase="1">🥈</span>
              <span *ngSwitchCase="2">🥉</span>
              <span *ngSwitchDefault>{{i+1}}</span>
            </ng-container>
          </td>
        </ng-container>

        <ng-container matColumnDef="player">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Player</th>
          <td mat-cell *matCellDef="let r">
            <span [class.me]="r.deviceId===myId">
              {{ r.nickname || (r.deviceId | slice:0:8) }}
            </span>
          </td>
        </ng-container>

        <ng-container matColumnDef="score">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Score</th>
          <td mat-cell *matCellDef="let r">{{ r.score }}</td>
        </ng-container>

        <ng-container matColumnDef="obstaclesCleared">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Obstacles</th>
          <td mat-cell *matCellDef="let r">{{ r.obstaclesCleared }}</td>
        </ng-container>

        <ng-container matColumnDef="durationSec">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Time(s)</th>
          <td mat-cell *matCellDef="let r">{{ r.durationSec | number:'1.0-1' }}</td>
        </ng-container>

        <ng-container matColumnDef="createdAt">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Date</th>
          <td mat-cell *matCellDef="let r">{{ r.createdAt | date:'yyyy-MM-dd HH:mm:ss' }}</td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="cols"></tr>
        <tr mat-row *matRowDef="let row; columns: cols;" [class.highlight]="row.deviceId===myId"></tr>
      </table>

      <mat-paginator [pageSize]="10" [pageSizeOptions]="[5,10,20]" showFirstLastButtons></mat-paginator>
    </div>
  </mat-card>
  `,
  styles:[`
    .board{max-width:960px;margin:0 auto;padding:12px}
    .header{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
    .table-wrap{overflow:auto}
    table{width:100%}
    .highlight{background:#fff7e6}
    .me{font-weight:600}
  `]
})
export class LeaderboardComponent implements OnInit {
  cols = ['rank','player','score','obstaclesCleared','durationSec','createdAt'];
  data = new MatTableDataSource<Row>([]);
  myId = localStorage.getItem(DEVICE_KEY) || '';

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(private api: ApiService) {}

  ngOnInit(){
    this.api.leaderboard().subscribe((d:any[])=>{
      const rows: Row[] = (d||[]).map(x => ({
        id: x.id ?? x.Id ?? '',
        score: x.score ?? x.Score ?? 0,
        obstaclesCleared: x.obstaclesCleared ?? x.ObstaclesCleared ?? 0,
        durationSec: x.durationSec ?? x.DurationSec ?? 0,
        createdAt: x.createdAt ?? x.CreatedAt ?? '',
        nickname: x.nickname ?? x.Nickname ?? '',
        deviceId: x.deviceId ?? x.DeviceId ?? ''
      }));
      this.data.data = rows;
      // Top 20 ise paginator’dan 10-10 gezebilirsin
      setTimeout(()=>{
        this.data.paginator = this.paginator;
        this.data.sort = this.sort;
      });
    });
  }
}
