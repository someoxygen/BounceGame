import { Routes } from '@angular/router';
import { GameCanvasComponent } from '../app/game/game-canvas/game-canvas';
import { LeaderboardComponent } from '../app/leaderboard/leaderboard';

export const routes: Routes = [
  { path: '', component: GameCanvasComponent },
  { path: 'leaderboard', component: LeaderboardComponent },
];
