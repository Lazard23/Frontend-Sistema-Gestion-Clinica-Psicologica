import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { saveAs } from 'file-saver';
import { environment } from 'src/environments/environment';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private apiUrl = environment.URL_SERVICIOS; // ej: http://127.0.0.1:8000/api

  constructor(private http: HttpClient) {}

exportarExcel() {
  const token = localStorage.getItem('token'); // donde guardas el token al loguearte

  return this.http.get(`${this.apiUrl}/export-excel`, {
    headers: {
      Authorization: `Bearer ${token}`
    },
    responseType: 'blob',
  });
}


  descargarExcel() {
    this.exportarExcel().subscribe((res: any) => {
      // res es un Blob
      saveAs(res, 'registros_por_ciclo_carrera_sexo.xlsx');
    });
  }
}
