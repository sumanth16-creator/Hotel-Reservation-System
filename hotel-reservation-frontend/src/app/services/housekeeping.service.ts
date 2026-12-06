import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { HousekeepingTask } from '../models/hotel.models';

@Injectable({ providedIn: 'root' })
export class HousekeepingService {
  private readonly url = `${environment.apiBaseUrl}/housekeeping-tasks`;

  constructor(private http: HttpClient) {}

  getAll(status?: string): Observable<HousekeepingTask[]> {
    let params = new HttpParams();
    if (status && status !== 'ALL') {
      params = params.set('status', status);
    }
    return this.http.get<HousekeepingTask[]>(this.url, { params });
  }

  getById(id: number): Observable<HousekeepingTask> {
    return this.http.get<HousekeepingTask>(`${this.url}/${id}`);
  }

  create(payload: HousekeepingTask): Observable<HousekeepingTask> {
    return this.http.post<HousekeepingTask>(this.url, payload);
  }

  update(id: number, payload: HousekeepingTask): Observable<HousekeepingTask> {
    return this.http.put<HousekeepingTask>(`${this.url}/${id}`, payload);
  }

  complete(id: number): Observable<HousekeepingTask> {
    return this.http.put<HousekeepingTask>(`${this.url}/${id}/complete`, {});
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
