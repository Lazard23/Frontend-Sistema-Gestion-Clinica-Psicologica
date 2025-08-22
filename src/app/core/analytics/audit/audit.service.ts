import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from 'src/app/config/config';
import { AuthService } from 'src/app/shared/auth/auth.service';

@Injectable({ providedIn: 'root' })
export class AuditService {
  constructor(private http: HttpClient, private auth: AuthService) {}

  /**
   * Obtiene logs de auditoría desde el backend con filtros opcionales.
   *
   * Notas:
   * - El backend hace "windowing" por defecto (últimos N registros) si no se
   *   envían filtros de fecha/actor para proteger la BD.
   * - Los parámetros vacíos/undefined no se envían.
   */
  getLogs(params: {
    from?: string;
    to?: string;
    actor_id?: number;
    actor_email?: string;
    type?: string;
    method?: string;
    status?: string;
    q?: string;
    page?: number;
    per_page?: number;
    before_id?: number;
    after_id?: number;
  }) {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        httpParams = httpParams.set(k, String(v));
      }
    });
    // Requiere token JWT válido (auth:api)
    const headers = new HttpHeaders({ Authorization: 'Bearer ' + this.auth.token });
    const URL = `${URL_SERVICIOS}/analytics/audit`;
    return this.http.get<any>(URL, { headers, params: httpParams });
  }

  /**
   * Descarga exportaciones en CSV o XLS (texto tabulado) respetando los filtros.
   */
  export(format: 'csv' | 'xls', params: {
    from?: string;
    to?: string;
    actor_id?: number;
    actor_email?: string;
    type?: string;
    method?: string;
    status?: string;
    q?: string;
  }) {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        httpParams = httpParams.set(k, String(v));
      }
    });
    const headers = new HttpHeaders({ Authorization: 'Bearer ' + this.auth.token });
    const URL = `${URL_SERVICIOS}/analytics/audit/export/${format}`;
    return this.http.get(URL, { headers, params: httpParams, responseType: 'blob' });
  }
}
