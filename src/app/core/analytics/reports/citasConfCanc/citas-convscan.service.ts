import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({ providedIn: 'root' })
export class CitasConvscanService {
  constructor(private http: HttpClient) {}

  getConfirmedVsCancelled(params?: Record<string, any>): Observable<any> {
    let httpParams = new HttpParams();
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') httpParams = httpParams.set(k, String(v));
      });
    }
    const url = `${environment.URL_SERVICIOS}/analytics/reports/appointments/confirmed-vs-cancelled`;
    return this.http.get(url, { params: httpParams });
  }
}

