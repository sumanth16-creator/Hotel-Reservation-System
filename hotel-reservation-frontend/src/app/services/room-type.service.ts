import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { RoomType } from '../models/hotel.models';

@Injectable({ providedIn: 'root' })
export class RoomTypeService {
  private readonly url = `${environment.apiBaseUrl}/room-types`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<RoomType[]> {
    return this.http.get<RoomType[]>(this.url);
  }

  getById(id: number): Observable<RoomType> {
    return this.http.get<RoomType>(`${this.url}/${id}`);
  }

  create(payload: RoomType): Observable<RoomType> {
    return this.http.post<RoomType>(this.url, payload);
  }

  update(id: number, payload: RoomType): Observable<RoomType> {
    return this.http.put<RoomType>(`${this.url}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
