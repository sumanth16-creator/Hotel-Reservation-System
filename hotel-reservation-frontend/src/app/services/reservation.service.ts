import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { DashboardSummary, Reservation } from '../models/hotel.models';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly url = `${environment.apiBaseUrl}/reservations`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(this.url);
  }

  getById(id: number): Observable<Reservation> {
    return this.http.get<Reservation>(`${this.url}/${id}`);
  }

  getDashboardSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.url}/dashboard-summary`);
  }

  create(payload: Reservation): Observable<Reservation> {
    return this.http.post<Reservation>(this.url, payload);
  }

  update(id: number, payload: Reservation): Observable<Reservation> {
    return this.http.put<Reservation>(`${this.url}/${id}`, payload);
  }

  checkIn(id: number): Observable<Reservation> {
    return this.http.put<Reservation>(`${this.url}/${id}/check-in`, {});
  }

  checkOut(id: number): Observable<Reservation> {
    return this.http.put<Reservation>(`${this.url}/${id}/check-out`, {});
  }

  cancel(id: number): Observable<Reservation> {
    return this.http.put<Reservation>(`${this.url}/${id}/cancel`, {});
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
