import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { ApexNonAxisChartSeries, ApexChart } from 'ng-apexcharts';
import { ExportUtil } from 'src/app/shared/utils/export.util';

@Component({
  selector: 'app-pacientes-nuevos',
  templateUrl: './pacientes-nuevos.component.html',
  styleUrls: ['./pacientes-nuevos.component.scss']
})
export class PacientesNuevosComponent implements OnInit {
  fromDate?: Date;
  toDate?: Date;
  isLoading = false;

  totals = { new: 0, returning: 0, total: 0 };

  public series: ApexNonAxisChartSeries = [];
  public chart: ApexChart = { id: 'new-vs-returning', type: 'donut', height: 320, toolbar: { show: false } } as ApexChart;
  public labels: string[] = ['Nuevos', 'Recurrentes'];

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
      .get<any>(`${environment.URL_SERVICIOS}/analytics/reports/patients/new-vs-returning`, { params })
      .subscribe({
        next: (res) => {
          this.totals = res?.totals ?? { new: 0, returning: 0, total: 0 };
          this.series = [this.totals.new, this.totals.returning];
          this.isLoading = false;
        },
        error: () => (this.isLoading = false),
        complete: () => (this.isLoading = false)
      });
  }

  exportXLS(): void {
    const rows = [
      { tipo: 'Nuevos', total: this.totals.new },
      { tipo: 'Recurrentes', total: this.totals.returning },
      { tipo: 'Total', total: this.totals.total },
    ];
    const cols = [ { key: 'tipo', header: 'Tipo' }, { key: 'total', header: 'Total' } ];
    ExportUtil.toXLS(rows, cols, 'pacientes_nuevos_vs_recurrentes');
  }

  async exportPDF(): Promise<void> {
    let chartImg = '';
    try {
      // @ts-ignore
      const res = await (window as any).ApexCharts.exec('new-vs-returning', 'dataURI');
      if (res?.imgURI) chartImg = `<img style=\\\"max-width:100%\\\" src=\\\"${res.imgURI}\\\"/>`;
    } catch {}
    const rows = `
      <tr><td>Nuevos</td><td>${this.totals.new}</td></tr>
      <tr><td>Recurrentes</td><td>${this.totals.returning}</td></tr>
      <tr><td><b>Total</b></td><td><b>${this.totals.total}</b></td></tr>
    `;
    const html = `
      <div style=\"font-family:Arial, Helvetica, sans-serif;\">\n        <h2 style=\"margin:0 0 8px;\">Pacientes Nuevos vs Recurrentes</h2>\n        <div style=\"font-size:12px;color:#444;margin-bottom:12px;\">\n          ${this.fromDate ? `Desde: <b>${this.fromDate.toLocaleDateString()}</b> · ` : ''}
          ${this.toDate ? `Hasta: <b>${this.toDate.toLocaleDateString()}</b>` : ''}
        </div>\n        ${chartImg ? `<div style=\\\"margin:10px 0\\\">${chartImg}</div>` : ''}\n        <h3 style=\"margin:16px 0 6px;\">Detalle</h3>\n        <table style=\"width:100%;border-collapse:collapse;font-size:12px;\"> \n          <thead>\n            <tr>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Tipo</th>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Total</th>\n            </tr>\n          </thead>\n          <tbody>${rows}</tbody>\n        </table>\n      </div>`;
    ExportUtil.printHTML(html, 'Pacientes Nuevos vs Recurrentes');
  }
}

