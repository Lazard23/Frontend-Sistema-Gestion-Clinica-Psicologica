import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { ApexAxisChartSeries, ApexChart, ApexDataLabels, ApexGrid, ApexLegend, ApexStroke, ApexXAxis, ApexYAxis } from 'ng-apexcharts';
import { ExportUtil } from 'src/app/shared/utils/export.util';

@Component({
  selector: 'app-citas-franja',
  templateUrl: './citas-franja.component.html',
  styleUrls: ['./citas-franja.component.scss']
})
export class CitasFranjaComponent implements OnInit {
  fromDate?: Date;
  toDate?: Date;
  isLoading = false;

  rows: Array<{ hour: string; total: number }> = [];

  public series: ApexAxisChartSeries = [];
  public chart: ApexChart = { id: 'by-hour', type: 'bar', height: 320, toolbar: { show: false } } as ApexChart;
  public xaxis: ApexXAxis = { categories: [] };
  public yaxis: ApexYAxis = { labels: { formatter: (v) => v.toFixed(0) } };
  public dataLabels: ApexDataLabels = { enabled: false };
  public stroke: ApexStroke = { show: true, width: 2 };
  public grid: ApexGrid = { strokeDashArray: 4 };
  public legend: ApexLegend = { position: 'bottom' };

  constructor(private http: HttpClient) {}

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
      .get<any>(`${environment.URL_SERVICIOS}/analytics/reports/appointments/by-hour`, { params })
      .subscribe({
        next: (res) => {
          this.rows = res?.by_hour ?? [];
          const hours = Array.from({ length: 24 }, (_, i) => (i < 10 ? '0' : '') + i);
          const map = new Map(this.rows.map((r: any) => [String(r.hour).padStart(2, '0'), r.total]));
          this.xaxis = { categories: hours };
          this.series = [{ name: 'Citas', data: hours.map((h) => map.get(h) || 0) }];
          this.isLoading = false;
        },
        error: () => (this.isLoading = false),
        complete: () => (this.isLoading = false)
      });
  }

  exportXLS(): void {
    const params: { from?: string; to?: string } = {};
    if (this.fromDate) params.from = this.fromDate.toISOString().slice(0, 10);
    if (this.toDate) params.to = this.toDate.toISOString().slice(0, 10);

    console.log("Exportando a XLSX con parámetros:", params);

    this.http.get(environment.URL_SERVICIOS+'/appointment/exportFranjaXlsx', { params, responseType: 'blob' }).subscribe(blob => {
        const link = document.createElement('a');
        const objectUrl = URL.createObjectURL(blob);
        link.href = objectUrl;
        link.setAttribute('download', `citas_por_franja_horaria_${new Date().toISOString()}.xlsx`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(objectUrl);
    }, error => {
        console.error("Error al exportar a XLSX:", error);
    });
}

  async exportPDF(): Promise<void> {
    let chartImg = '';
    try {
      const res = await (window as any).ApexCharts.exec('by-hour', 'dataURI');
      if (res?.imgURI) chartImg = `<img style="max-width:100%" src="${res.imgURI}"/>`;
    } catch (error) {
      console.error('Error al generar imagen del gráfico:', error);
    }
    const rowsHTML = this.rows.map((r) => `<tr><td>${r.hour || ''}:00</td><td>${r.total}</td></tr>`).join('');
    const html = `
      <div style="font-family:Arial, Helvetica, sans-serif;">
        <h2 style="margin:0 0 8px;">Citas por Franja Horaria</h2>
        <div style="font-size:12px;color:#444;margin-bottom:12px;">
          ${this.fromDate ? `Desde: <b>${this.fromDate.toLocaleDateString()}</b> · ` : ''}
          ${this.toDate ? `Hasta: <b>${this.toDate.toLocaleDateString()}</b>` : ''}
        </div>
        ${chartImg ? `<div style="margin:10px 0">${chartImg}</div>` : ''}
        <h3 style="margin:16px 0 6px;">Detalle</h3>
        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <thead>
            <tr>
              <th style="text-align:left;border-bottom:1px solid #ccc;padding:6px;">Hora</th>
              <th style="text-align:left;border-bottom:1px solid #ccc;padding:6px;">Total</th>
            </tr>
          </thead>
          <tbody>${rowsHTML}</tbody>
        </table>
      </div>`;
    ExportUtil.printHTML(html, 'Citas por Franja Horaria');
  }
}

