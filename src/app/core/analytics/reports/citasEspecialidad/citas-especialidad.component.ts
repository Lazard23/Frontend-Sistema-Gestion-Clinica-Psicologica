import { Component, OnInit } from '@angular/core';
import { CitasEspecialidadService } from './citas-especialidad.service';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexGrid,
  ApexLegend,
  ApexNonAxisChartSeries,
  ApexStroke,
  ApexXAxis,
  ApexYAxis
} from 'ng-apexcharts';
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
  public lineChart: ApexChart = {
    id: 'spec-by-date',
    type: 'line',
    height: 300,
    toolbar: { show: false }
  } as ApexChart;
  public lineXAxis: ApexXAxis = { categories: [] };
  public lineYAxis: ApexYAxis = { labels: { formatter: (v) => v.toFixed(0) } };
  public lineDataLabels: ApexDataLabels = { enabled: false };
  public lineStroke: ApexStroke = { show: true, width: 2 };
  public lineGrid: ApexGrid = { strokeDashArray: 4 };
  public lineLegend: ApexLegend = { position: 'bottom' };

  // Chart: distribución por especialidad
  public pieSeries: ApexNonAxisChartSeries = [];
  public pieChart: ApexChart = {
    id: 'spec-pie',
    type: 'pie',
    height: 320,
    toolbar: { show: false }
  } as ApexChart;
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
    if (this.fromDate && this.toDate && this.toDate < this.fromDate) {
      const temp = this.fromDate;
      this.fromDate = this.toDate;
      this.toDate = temp;
    }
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
          try {
            console.log('[CitasEspecialidad] params:', dbgParams, 'response:', res);
          } catch {}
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
        error: () => {
          this.isLoading = false;
        },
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

    console.log('Método exportXLS llamado con parámetros:', params); // Para depuración

    this.http
      .get(environment.URL_SERVICIOS + '/appointment/exportSpecialityXlsx', {
        params,
        responseType: 'blob'
      })
      .subscribe(
        (blob: Blob) => {
          const link = document.createElement('a');
          const objectUrl = URL.createObjectURL(blob);
          link.href = objectUrl;
          link.setAttribute('download', `citas_por_especialidad_${new Date().toISOString()}.xlsx`);
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(objectUrl);
        },
        (error) => {
          console.error('Error al exportar a XLSX:', error); // Para depuración
        }
      );
  }

  async exportPDF(): Promise<void> {
    const pdf = new jsPDF();
    const content = document.getElementById('pdf-content');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 10;
    const title = 'Informe de Citas por Especialidad';

    // Título centrado
    pdf.setFontSize(18);
    const titleY = 18;
    pdf.text(title, pageWidth / 2, titleY, { align: 'center' });

    if (content) {
      const canvas = await html2canvas(content, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');

      // Ajustar la imagen al ancho disponible con márgenes
      const availableWidth = pageWidth - margin * 2;
      const imgWidth = availableWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      // Colocar la imagen debajo del título
      const imgStartY = titleY + 8;
      const maxImgHeight = pageHeight - imgStartY - margin;

      // Si la imagen es demasiada alta, escalar para que quepa en la página
      let finalImgWidth = imgWidth;
      let finalImgHeight = imgHeight;
      if (imgHeight > maxImgHeight) {
        finalImgHeight = maxImgHeight;
        finalImgWidth = (canvas.width * finalImgHeight) / canvas.height;
      }

      pdf.addImage(imgData, 'PNG', margin, imgStartY, finalImgWidth, finalImgHeight);
      pdf.save('citas_por_especialidad.pdf');
    } else console.error("No se encontró el elemento con ID 'pdf-content'.");
  }
}