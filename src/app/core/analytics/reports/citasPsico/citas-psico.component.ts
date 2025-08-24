import { Component, OnInit } from '@angular/core';
import { CitasPsicoService } from './citas-psico.service';
import { ExportUtil } from 'src/app/shared/utils/export.util';
import { ApexAxisChartSeries, ApexChart, ApexDataLabels, ApexGrid, ApexLegend, ApexStroke, ApexXAxis, ApexYAxis } from 'ng-apexcharts';

@Component({
  selector: 'app-citas-psico',
  templateUrl: './citas-psico.component.html',
  styleUrls: ['./citas-psico.component.scss']
})
export class CitasPsicoComponent implements OnInit {
  fromDate?: Date;
  toDate?: Date;
  top = 10;
  isLoading = false;

  rows: Array<{ doctor: string; total_attended: number }> = [];

  public series: ApexAxisChartSeries = [];
  public chart: ApexChart = { id: 'prod-by-doctor', type: 'bar', height: 320, toolbar: { show: false } } as ApexChart;
  public xaxis: ApexXAxis = { categories: [] };
  public yaxis: ApexYAxis = { labels: { formatter: (v) => v.toFixed(0) } };
  public dataLabels: ApexDataLabels = { enabled: false };
  public stroke: ApexStroke = { show: true, width: 2 };
  public grid: ApexGrid = { strokeDashArray: 4 };
  public legend: ApexLegend = { position: 'bottom' };

  constructor(private svc: CitasPsicoService) { }

  ngOnInit(): void {
    const now = new Date();
    this.fromDate = new Date(now.getFullYear(), 0, 1);
    this.toDate = now;
    this.refresh();
  }

  refresh(): void {
    this.isLoading = true;
    const params: any = { top: this.top };
    if (this.fromDate) params.from = this.fromDate.toISOString().slice(0, 10);
    if (this.toDate) params.to = this.toDate.toISOString().slice(0, 10);
    this.svc.byDoctor(params).subscribe({
      next: (res) => {
        this.rows = res?.data ?? [];
        this.xaxis = { categories: this.rows.map((r) => r.doctor) };
        this.series = [{ name: 'Atendidas', data: this.rows.map((r) => r.total_attended) }];
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; },
      complete: () => (this.isLoading = false)
    });
  }

  private downloadBlob(blob: Blob, filename: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  exportXLS(): void {
  const params: any = { top: this.top };
  if (this.fromDate) params.from = this.fromDate.toISOString().slice(0, 10);
  if (this.toDate) params.to = this.toDate.toISOString().slice(0, 10);

  this.svc.exportProductivityXlsx(params).subscribe((blob) => {
    this.downloadBlob(blob, `citas_atendidas_por_doctor_${new Date().toISOString().slice(0, 19)}.xlsx`);
  });
}

  async exportPDF(): Promise<void> {
    let chartImg = '';
    try {
      // @ts-ignore
      const res = await (window as any).ApexCharts.exec('prod-by-doctor', 'dataURI');
      if (res?.imgURI) chartImg = `<img style=\\\"max-width:100%\\\" src=\\\"${res.imgURI}\\\"/>`;
    } catch { }
    const rows = this.rows.map((r) => `<tr><td>${r.doctor}</td><td>${r.total_attended}</td></tr>`).join('');
    const html = `
      <div style=\"font-family:Arial, Helvetica, sans-serif;\">\n        <h2 style=\"margin:0 0 8px;\">Citas atendidas por psicólogo</h2>\n        <div style=\"font-size:12px;color:#444;margin-bottom:12px;\">\n          ${this.fromDate ? `Desde: <b>${this.fromDate.toLocaleDateString()}</b> · ` : ''}
          ${this.toDate ? `Hasta: <b>${this.toDate.toLocaleDateString()}</b>` : ''}
          · Top: <b>${this.top}</b>\n        </div>\n        ${chartImg ? `<div style=\\\"margin:10px 0\\\">${chartImg}</div>` : ''}\n        <h3 style=\"margin:16px 0 6px;\">Detalle</h3>\n        <table style=\"width:100%;border-collapse:collapse;font-size:12px;\"> \n          <thead>\n            <tr>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Doctor</th>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Atendidas</th>\n            </tr>\n          </thead>\n          <tbody>${rows}</tbody>\n        </table>\n      </div>`;
    ExportUtil.printHTML(html, 'Citas Atendidas por Psicólogo');
  }
}
