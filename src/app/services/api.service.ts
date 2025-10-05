// src/app/services/api.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  base = environment.apiBase; // es: https://imister-be-xxxxx.a.run.app
  constructor(private http: HttpClient) {}

  createWorkout(body: any) {
    return this.http.post(`${this.base}/api/workouts`, body);
  }

  listWorkouts() {
    return this.http.get(`${this.base}/api/workouts`);
  }
}

