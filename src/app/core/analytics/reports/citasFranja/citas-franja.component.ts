import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexGrid,
  ApexLegend,
  ApexStroke,
  ApexXAxis,
  ApexYAxis
} from 'ng-apexcharts';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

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
  public chart: ApexChart = {
    id: 'by-hour',
    type: 'bar',
    height: 320,
    toolbar: { show: false }
  } as ApexChart;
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
    if (this.fromDate && this.toDate && this.toDate < this.fromDate) {
      const temp = this.fromDate;
      this.fromDate = this.toDate;
      this.toDate = temp;
    }
    let params = new HttpParams();
    if (this.fromDate) params = params.set('from', this.fromDate.toISOString().slice(0, 10));
    if (this.toDate) params = params.set('to', this.toDate.toISOString().slice(0, 10));
    this.http
      .get<any>(`${environment.URL_SERVICIOS}/analytics/reports/appointments/by-hour`, { params })
      .subscribe({
        next: (res) => {
          this.rows = res?.by_hour ?? [];
          const hours = Array.from({ length: 24 }, (_, i) => (i < 10 ? '0' : '') + i);
          const map = new Map(
            this.rows.map((r: any) => [String(r.hour).padStart(2, '0'), r.total])
          );
          this.xaxis = { categories: hours };
          this.series = [{ name: 'Citas', data: hours.map((h) => map.get(h) || 0) }];
          this.isLoading = false;
        },
        error: () => (this.isLoading = false),
        complete: () => (this.isLoading = false)
      });
  }

  exportXLS(): void {
    if (this.fromDate && this.toDate && this.toDate < this.fromDate) {
      const temp = this.fromDate;
      this.fromDate = this.toDate;
      this.toDate = temp;
    }
    const params: { from?: string; to?: string } = {};
    if (this.fromDate) params.from = this.fromDate.toISOString().slice(0, 10);
    if (this.toDate) params.to = this.toDate.toISOString().slice(0, 10);

    console.log('Exportando a XLSX con parámetros:', params);

    this.http
      .get(environment.URL_SERVICIOS + '/appointment/exportFranjaXlsx', {
        params,
        responseType: 'blob'
      })
      .subscribe(
        (blob) => {
          const link = document.createElement('a');
          const objectUrl = URL.createObjectURL(blob);
          link.href = objectUrl;
          link.setAttribute(
            'download',
            `citas_por_franja_horaria_${new Date().toISOString()}.xlsx`
          );
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(objectUrl);
        },
        (error) => {
          console.error('Error al exportar a XLSX:', error);
        }
      );
  }

  async exportPDF(): Promise<void> {
    const pdf = new jsPDF();
    const content = document.getElementById('pdf-content');
    pdf.setFontSize(20);

    const title = 'Informe de Citas por Franjas';
    const pageWidth = pdf.internal.pageSize.getWidth();
    const textWidth = pdf.getTextWidth(title);
    const titleX = (pageWidth - textWidth) / 2;
    pdf.text(title, titleX, 20);

    if (content) {
      const canvas = await html2canvas(content, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const imgWidth = pdf.internal.pageSize.getWidth();
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      const contentY = 30;
      pdf.addImage(imgData, 'PNG', 2.4, contentY, imgWidth, imgHeight);
      pdf.save('citas_por_franja.pdf');
    } else console.error("No se encontró el elemento con ID 'pdf-content'.");
  }
}
