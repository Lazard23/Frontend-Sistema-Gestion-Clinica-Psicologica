import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { ApexNonAxisChartSeries, ApexChart } from 'ng-apexcharts';
import { ExportUtil } from 'src/app/shared/utils/export.util';

@Component({
  selector: 'app-citas-modalidad',
  templateUrl: './citas-modalidad.component.html',
  styleUrls: ['./citas-modalidad.component.scss']
})
export class CitasModalidadComponent implements OnInit {
  fromDate?: Date;
  toDate?: Date;
  isLoading = false;

  rows: Array<{ modality: string; total: number }> = [];

  public series: ApexNonAxisChartSeries = [];
  public chart: ApexChart = { id: 'by-modality', type: 'pie', height: 320, toolbar: { show: false } } as ApexChart;
  public labels: string[] = [];

  constructor(private http: HttpClient) { }

  ngOnInit(): void {
    const now = new Date();
    this.fromDate = new Date(now.getFullYear(), 0, 1);
    this.toDate = now;
    this.refresh();
  }

  refresh(): void {
    this.isLoading = true;
    let params = new HttpParams();
    if (this.fromDate) params = params.set('from', this.fromDate.toISOString().slice(0, 10));
    if (this.toDate) params = params.set('to', this.toDate.toISOString().slice(0, 10));
    this.http
      .get<any>(`${environment.URL_SERVICIOS}/analytics/reports/appointments/by-modality`, { params })
      .subscribe({
        next: (res) => {
          this.rows = res?.by_modality ?? [];
          this.labels = this.rows.map((r) => r.modality || 'N/D');
          this.series = this.rows.map((r) => r.total);
          this.isLoading = false;
        },
        error: () => (this.isLoading = false),
        complete: () => (this.isLoading = false)
      });
  }

exportModality() {
    const fromDate = this.fromDate ? this.fromDate.toISOString().slice(0, 10) : '';
    const toDate = this.toDate ? this.toDate.toISOString().slice(0, 10) : '';
    const url = environment.URL_SERVICIOS + `/appointment/modality?from=${fromDate}&to=${toDate}`;

    const token = localStorage.getItem('token'); // o donde lo guardes

    fetch(url, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
        .then(response => {
            if (!response.ok) {
                console.error('Respuesta del servidor:', response);
                throw new Error('Error al exportar');
            }
            return response.blob();
        })
        .then(blob => {
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'citas_por_modalidad.xlsx';
            document.body.appendChild(a);
            a.click();
            a.remove();
        })
        .catch(error => {
            console.error('Error en la exportación:', error);
        });
}

  async exportPDF(): Promise<void> {
    let chartImg = '';
    try {
      const res = await (window as any).ApexCharts.exec('by-modality', 'dataURI');
      if (res?.imgURI) chartImg = `<img style=\\\"max-width:100%\\\" src=\\\"${res.imgURI}\\\"/>`;
    } catch { }
    const rows = this.rows.map((r) => `<tr><td>${r.modality || ''}</td><td>${r.total}</td></tr>`).join('');
    const html = `
      <div style=\"font-family:Arial, Helvetica, sans-serif;\">\n        <h2 style=\"margin:0 0 8px;\">Citas por Modalidad</h2>\n        <div style=\"font-size:12px;color:#444;margin-bottom:12px;\">\n          ${this.fromDate ? `Desde: <b>${this.fromDate.toLocaleDateString()}</b> · ` : ''}
          ${this.toDate ? `Hasta: <b>${this.toDate.toLocaleDateString()}</b>` : ''}
        </div>\n        ${chartImg ? `<div style=\\\"margin:10px 0\\\">${chartImg}</div>` : ''}\n        <h3 style=\"margin:16px 0 6px;\">Detalle</h3>\n        <table style=\"width:100%;border-collapse:collapse;font-size:12px;\"> \n          <thead>\n            <tr>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Modalidad</th>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Total</th>\n            </tr>\n          </thead>\n          <tbody>${rows}</tbody>\n        </table>\n      </div>`;
    ExportUtil.printHTML(html, 'Citas por Modalidad');
  }
}

