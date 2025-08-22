import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { ApexAxisChartSeries, ApexChart, ApexDataLabels, ApexGrid, ApexLegend, ApexStroke, ApexXAxis, ApexYAxis } from 'ng-apexcharts';
import { ExportUtil } from 'src/app/shared/utils/export.util';

@Component({
  selector: 'app-ingresos-mes',
  templateUrl: './ingresos-mes.component.html',
  styleUrls: ['./ingresos-mes.component.scss']
})
export class IngresosMesComponent implements OnInit {
  fromDate?: Date;
  toDate?: Date;
  isLoading = false;

  rows: Array<{ ym: string; income: number; total: number; attended: number }> = [];

  public series: ApexAxisChartSeries = [];
  public chart: ApexChart = { id: 'income-by-month', type: 'bar', height: 320, toolbar: { show: false } } as ApexChart;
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
      .get<any>(`${environment.URL_SERVICIOS}/analytics/reports/appointments/income/by-month`, { params })
      .subscribe({
        next: (res) => {
          this.rows = res?.by_month ?? [];
          this.xaxis = { categories: this.rows.map((r) => r.ym) };
          this.series = [
            { name: 'Ingresos', data: this.rows.map((r) => r.income) },
          ];
        },
        error: () => { this.isLoading = false; },
        complete: () => (this.isLoading = false)
      });
  }

  exportXLS(): void {
    const cols = [
      { key: 'ym', header: 'Mes' },
      { key: 'income', header: 'Ingresos' },
      { key: 'total', header: 'Citas totales' },
      { key: 'attended', header: 'Atendidas' },
    ];
    ExportUtil.toXLS(this.rows, cols, 'ingresos_por_mes');
  }

  async exportPDF(): Promise<void> {
    let chartImg = '';
    try {
      // @ts-ignore
      const res = await (window as any).ApexCharts.exec('income-by-month', 'dataURI');
      if (res?.imgURI) chartImg = `<img style=\\\"max-width:100%\\\" src=\\\"${res.imgURI}\\\"/>`;
    } catch {}
    const rows = this.rows
      .map((r) => `<tr><td>${r.ym}</td><td>${r.income}</td><td>${r.total}</td><td>${r.attended}</td></tr>`) 
      .join('');
    const html = `
      <div style=\"font-family:Arial, Helvetica, sans-serif;\">\n        <h2 style=\"margin:0 0 8px;\">Ingresos por Mes</h2>\n        <div style=\"font-size:12px;color:#444;margin-bottom:12px;\">\n          ${this.fromDate ? `Desde: <b>${this.fromDate.toLocaleDateString()}</b> · ` : ''}
          ${this.toDate ? `Hasta: <b>${this.toDate.toLocaleDateString()}</b>` : ''}
        </div>\n        ${chartImg ? `<div style=\\\"margin:10px 0\\\">${chartImg}</div>` : ''}\n        <h3 style=\"margin:16px 0 6px;\">Detalle mensual</h3>\n        <table style=\"width:100%;border-collapse:collapse;font-size:12px;\"> \n          <thead>\n            <tr>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Mes</th>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Ingresos</th>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Citas totales</th>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Atendidas</th>\n            </tr>\n          </thead>\n          <tbody>${rows}</tbody>\n        </table>\n      </div>`;
    ExportUtil.printHTML(html, 'Ingresos por Mes');
  }
}
