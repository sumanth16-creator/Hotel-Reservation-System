import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Room } from '../models/hotel.models';

@Injectable({ providedIn: 'root' })
export class RoomService {
  private readonly url = `${environment.apiBaseUrl}/rooms`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Room[]> {
    return this.http.get<Room[]>(this.url);
  }

  getById(id: number): Observable<Room> {
    return this.http.get<Room>(`${this.url}/${id}`);
  }

  getAvailableRooms(from: string, to: string): Observable<Room[]> {
    const params = new HttpParams().set('from', from).set('to', to);
    return this.http.get<Room[]>(`${this.url}/availability`, { params });
  }

  create(payload: Room): Observable<Room> {
    return this.http.post<Room>(this.url, payload);
  }

  update(id: number, payload: Room): Observable<Room> {
    return this.http.put<Room>(`${this.url}/${id}`, payload);
  }

  updateStatus(id: number, roomStatus: string): Observable<Room> {
    return this.http.put<Room>(`${this.url}/${id}/status`, { roomStatus });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
