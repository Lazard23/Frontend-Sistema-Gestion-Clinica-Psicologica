import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { ApexAxisChartSeries, ApexChart, ApexDataLabels, ApexGrid, ApexLegend, ApexStroke, ApexXAxis, ApexYAxis } from 'ng-apexcharts';
import { ExportUtil } from 'src/app/shared/utils/export.util';

@Component({
  selector: 'app-lead-time',
  templateUrl: './lead-time.component.html',
  styleUrls: ['./lead-time.component.scss']
})
export class LeadTimeComponent implements OnInit {
  fromDate?: Date;
  toDate?: Date;
  isLoading = false;

  avgHours = 0;
  avgDays = 0;
  count = 0;
  byDay: Array<{ day: string; avg_hours: number; total: number }> = [];

  public series: ApexAxisChartSeries = [];
  public chart: ApexChart = { id: 'lead-time-by-day', type: 'line', height: 320, toolbar: { show: false } } as ApexChart;
  public xaxis: ApexXAxis = { categories: [] };
  public yaxis: ApexYAxis = { labels: { formatter: (v) => v.toFixed(1) } };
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
      .get<any>(`${environment.URL_SERVICIOS}/analytics/reports/appointments/lead-time`, { params })
      .subscribe({
        next: (res) => {
          this.avgHours = res?.overall?.avg_hours ?? 0;
          this.avgDays = res?.overall?.avg_days ?? 0;
          this.count = res?.overall?.count ?? 0;
          this.byDay = res?.by_day ?? [];
          this.xaxis = { categories: this.byDay.map((r) => r.day) };
          this.series = [{ name: 'Promedio (horas)', data: this.byDay.map((r) => r.avg_hours) }];
          this.isLoading = false;
        },
        error: () => (this.isLoading = false),
        complete: () => (this.isLoading = false)
      });
  }

  exportXLS(): void {
    const cols = [ { key: 'day', header: 'Día' }, { key: 'avg_hours', header: 'Promedio (horas)' }, { key: 'total', header: 'Citas atendidas' } ];
    ExportUtil.toXLS(this.byDay, cols, 'lead_time_por_dia');
  }

  async exportPDF(): Promise<void> {
    let chartImg = '';
    try {
      // @ts-ignore
      const res = await (window as any).ApexCharts.exec('lead-time-by-day', 'dataURI');
      if (res?.imgURI) chartImg = `<img style=\\\"max-width:100%\\\" src=\\\"${res.imgURI}\\\"/>`;
    } catch {}
    const rows = this.byDay.map((r) => `<tr><td>${r.day}</td><td>${r.avg_hours.toFixed(2)}</td><td>${r.total}</td></tr>`).join('');
    const html = `
      <div style=\"font-family:Arial, Helvetica, sans-serif;\">\n        <h2 style=\"margin:0 0 8px;\">Lead Time entre Creación y Atención</h2>\n        <div style=\"font-size:12px;color:#444;margin-bottom:12px;\">\n          ${this.fromDate ? `Desde: <b>${this.fromDate.toLocaleDateString()}</b> · ` : ''}
          ${this.toDate ? `Hasta: <b>${this.toDate.toLocaleDateString()}</b>` : ''}
          · Promedio: <b>${this.avgHours.toFixed(2)} h</b> (~${this.avgDays.toFixed(2)} días)
          · Muestras: <b>${this.count}</b>\n        </div>\n        ${chartImg ? `<div style=\\\"margin:10px 0\\\">${chartImg}</div>` : ''}\n        <h3 style=\"margin:16px 0 6px;\">Detalle por día</h3>\n        <table style=\"width:100%;border-collapse:collapse;font-size:12px;\"> \n          <thead>\n            <tr>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Día</th>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Promedio (horas)</th>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Citas atendidas</th>\n            </tr>\n          </thead>\n          <tbody>${rows}</tbody>\n        </table>\n      </div>`;
    ExportUtil.printHTML(html, 'Lead Time');
  }
}

