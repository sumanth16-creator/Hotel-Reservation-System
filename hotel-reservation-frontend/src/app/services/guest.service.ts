import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Guest } from '../models/hotel.models';

@Injectable({ providedIn: 'root' })
export class GuestService {
  private readonly url = `${environment.apiBaseUrl}/guests`;

  constructor(private http: HttpClient) {}

  getAll(search?: string): Observable<Guest[]> {
    let params = new HttpParams();
    if (search && search.trim().length > 0) {
      params = params.set('search', search.trim());
    }
    return this.http.get<Guest[]>(this.url, { params });
  }

  getById(id: number): Observable<Guest> {
    return this.http.get<Guest>(`${this.url}/${id}`);
  }

  create(payload: Guest): Observable<Guest> {
    return this.http.post<Guest>(this.url, payload);
  }

  update(id: number, payload: Guest): Observable<Guest> {
    return this.http.put<Guest>(`${this.url}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
