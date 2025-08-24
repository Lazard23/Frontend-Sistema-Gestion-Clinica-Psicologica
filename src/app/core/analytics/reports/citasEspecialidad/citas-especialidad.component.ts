import { Component, OnInit } from '@angular/core';
import { CitasEspecialidadService } from './citas-especialidad.service';
import { ApexAxisChartSeries, ApexChart, ApexDataLabels, ApexGrid, ApexLegend, ApexNonAxisChartSeries, ApexStroke, ApexXAxis, ApexYAxis } from 'ng-apexcharts';
import { ExportUtil } from 'src/app/shared/utils/export.util';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment.development';

@Component({
  selector: 'app-citas-especialidad',
  templateUrl: './citas-especialidad.component.html',
  styleUrls: ['./citas-especialidad.component.scss']
})
export class CitasEspecialidadComponent implements OnInit {
  // Filtros
  fromDate?: Date;
  toDate?: Date;
  isLoading = false;

  // Datos
  byDate: Array<{ date: string; total: number }> = [];
  bySpeciality: Array<{ speciality: string; total: number }> = [];
  byStatus: Array<{ status: string; total: number }> = [];

  // Chart: evolución diaria
  public lineSeries: ApexAxisChartSeries = [];
  public lineChart: ApexChart = { id: 'spec-by-date', type: 'line', height: 300, toolbar: { show: false } } as ApexChart;
  public lineXAxis: ApexXAxis = { categories: [] };
  public lineYAxis: ApexYAxis = { labels: { formatter: (v) => v.toFixed(0) } };
  public lineDataLabels: ApexDataLabels = { enabled: false };
  public lineStroke: ApexStroke = { show: true, width: 2 };
  public lineGrid: ApexGrid = { strokeDashArray: 4 };
  public lineLegend: ApexLegend = { position: 'bottom' };

  // Chart: distribución por especialidad
  public pieSeries: ApexNonAxisChartSeries = [];
  public pieChart: ApexChart = { id: 'spec-pie', type: 'pie', height: 320, toolbar: { show: false } } as ApexChart;
  public pieLabels: string[] = [];

  constructor(private svc: CitasEspecialidadService, private http: HttpClient) {} // Inyección del servicio HttpClient


  ngOnInit(): void {
    const now = new Date();
    this.fromDate = new Date(now.getFullYear(), 0, 1);
    this.toDate = now;
    this.refresh();
  }

  refresh(): void {
    this.isLoading = true;
    const params: any = {};
    if (this.fromDate) params.from = this.fromDate.toISOString().slice(0, 10);
    if (this.toDate) params.to = this.toDate.toISOString().slice(0, 10);
    const dbgParams: any = {};
    if (this.fromDate) dbgParams.from = this.fromDate.toISOString().slice(0, 10);
    if (this.toDate) dbgParams.to = this.toDate.toISOString().slice(0, 10);
    this.svc
      .summary(params)
      .pipe()
      .subscribe({
        next: (res) => {
          try { console.log('[CitasEspecialidad] params:', dbgParams, 'response:', res); } catch {}
          this.byDate = res?.by_date ?? [];
          this.bySpeciality = res?.by_speciality ?? [];
          this.byStatus = res?.by_status ?? [];
          // Build line
          this.lineXAxis = { categories: this.byDate.map((r) => r.date) };
          this.lineSeries = [{ name: 'Total citas', data: this.byDate.map((r) => r.total) }];
          // Build pie
          this.pieLabels = this.bySpeciality.map((r) => r.speciality || 'Sin especialidad');
          this.pieSeries = this.bySpeciality.map((r) => r.total);
          this.isLoading = false;
      },
      error: () => { this.isLoading = false; },
      complete: () => (this.isLoading = false),
    });
  }

  exportXLS(): void {
    const params: { from?: string; to?: string } = {};
    if (this.fromDate) params.from = this.fromDate.toISOString().slice(0, 10);
    if (this.toDate) params.to = this.toDate.toISOString().slice(0, 10);

    console.log("Método exportXLS llamado con parámetros:", params); // Para depuración

    this.http.get(environment.URL_SERVICIOS+'/appointment/exportSpecialityXlsx', { params, responseType: 'blob' }).subscribe((blob: Blob) => {
        const link = document.createElement('a');
        const objectUrl = URL.createObjectURL(blob);
        link.href = objectUrl;
        link.setAttribute('download', `citas_por_especialidad_${new Date().toISOString()}.xlsx`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(objectUrl);
    }, error => {
        console.error("Error al exportar a XLSX:", error); // Para depuración
    });
  }
  
  async exportPDF(): Promise<void> {
    let lineImg = '';
    let pieImg = '';
    try {
      // @ts-ignore
      const l = await (window as any).ApexCharts.exec('spec-by-date', 'dataURI');
      if (l?.imgURI) lineImg = `<img style=\\\"max-width:100%\\\" src=\\\"${l.imgURI}\\\"/>`;
    } catch {}
    try {
      // @ts-ignore
      const p = await (window as any).ApexCharts.exec('spec-pie', 'dataURI');
      if (p?.imgURI) pieImg = `<img style=\\\"max-width:100%\\\" src=\\\"${p.imgURI}\\\"/>`;
    } catch {}

    const rows = this.bySpeciality.map((r) => `<tr><td>${r.speciality || ''}</td><td>${r.total}</td></tr>`).join('');
    const html = `
      <div style=\"font-family:Arial, Helvetica, sans-serif;\">\n        <h2 style=\"margin:0 0 8px;\">Citas por Especialidad</h2>\n        <div style=\"font-size:12px;color:#444;margin-bottom:12px;\">\n          ${this.fromDate ? `Desde: <b>${this.fromDate.toLocaleDateString()}</b> · ` : ''}
          ${this.toDate ? `Hasta: <b>${this.toDate.toLocaleDateString()}</b>` : ''}
        </div>\n        ${lineImg ? `<div style=\\\"margin:10px 0\\\">${lineImg}</div>` : ''}\n        ${pieImg ? `<div style=\\\"margin:10px 0\\\">${pieImg}</div>` : ''}\n        <h3 style=\"margin:16px 0 6px;\">Detalle</h3>\n        <table style=\"width:100%;border-collapse:collapse;font-size:12px;\"> \n          <thead>\n            <tr>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Especialidad</th>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Total</th>\n            </tr>\n          </thead>\n          <tbody>${rows}</tbody>\n        </table>\n      </div>`;
    ExportUtil.printHTML(html, 'Citas por Especialidad');
  }
}
