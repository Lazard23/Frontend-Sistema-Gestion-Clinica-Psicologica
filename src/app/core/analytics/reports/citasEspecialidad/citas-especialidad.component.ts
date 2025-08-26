import { Component, OnInit } from '@angular/core';
import { CitasEspecialidadService } from './citas-especialidad.service';
import { ApexAxisChartSeries, ApexChart, ApexDataLabels, ApexGrid, ApexLegend, ApexNonAxisChartSeries, ApexStroke, ApexXAxis, ApexYAxis } from 'ng-apexcharts';
import { ExportUtil } from 'src/app/shared/utils/export.util';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment.development';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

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
    const pdf = new jsPDF();

    const content = document.getElementById('pdf-content');

    if (content) {
        const canvas = await html2canvas(content, {
            scale: 2 // Aumenta la escala para mejor calidad
        });
        const imgData = canvas.toDataURL('image/png');
        const imgWidth = pdf.internal.pageSize.getWidth();
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        pdf.addImage(imgData, 'PNG', 2.4, 10, imgWidth, imgHeight);
        pdf.save('citas_por_especialidad.pdf');
    } else {
        console.error("No se encontró el elemento con ID 'pdf-content'.");
    }
}
}
