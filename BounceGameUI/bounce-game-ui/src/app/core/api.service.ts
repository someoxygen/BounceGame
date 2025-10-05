import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = environment.apiBase;

  constructor(private http: HttpClient) {}

  submitRun(payload: {
    deviceId: string;
    nickname?: string;
    score: number;
    obstaclesCleared: number;
    durationSec: number;
    collisions: number;
  }) {
    return this.http.post(`${this.base}/runs`, payload);
  }

  leaderboard() {
    return this.http.get<any[]>(`${this.base}/leaderboard`);
  }

  stats(deviceId: string) {
    return this.http.get<any>(`${this.base}/stats/${deviceId}`);
  }
}
