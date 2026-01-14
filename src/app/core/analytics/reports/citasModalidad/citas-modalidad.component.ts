import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { ApexNonAxisChartSeries, ApexChart } from 'ng-apexcharts';
import { ExportUtil } from 'src/app/shared/utils/export.util';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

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
  public chart: ApexChart = {
    id: 'by-modality',
    type: 'pie',
    height: 320,
    toolbar: { show: false }
  } as ApexChart;
  public labels: string[] = [];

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
      .get<any>(`${environment.URL_SERVICIOS}/analytics/reports/appointments/by-modality`, {
        params
      })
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
    if (this.fromDate && this.toDate && this.toDate < this.fromDate) {
      const temp = this.fromDate;
      this.fromDate = this.toDate;
      this.toDate = temp;
    }
    const fromDate = this.fromDate ? this.fromDate.toISOString().slice(0, 10) : '';
    const toDate = this.toDate ? this.toDate.toISOString().slice(0, 10) : '';
    const url = environment.URL_SERVICIOS + `/appointment/modality?from=${fromDate}&to=${toDate}`;

    const token = localStorage.getItem('token');

    fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then((response) => {
        if (!response.ok) {
          console.error('Respuesta del servidor:', response);
          throw new Error('Error al exportar');
        }
        return response.blob();
      })
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'citas_por_modalidad.xlsx';
        document.body.appendChild(a);
        a.click();
        a.remove();
      })
      .catch((error) => {
        console.error('Error en la exportación:', error);
      });
  }

  async exportPDF(): Promise<void> {
    const pdf = new jsPDF();
    const content = document.getElementById('pdf-content');
    pdf.setFontSize(20);

    const title = 'Informe de Citas por Modalidad';
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const textWidth = pdf.getTextWidth(title);
    const titleX = (pageWidth - textWidth) / 2;
    pdf.text(title, titleX, 20);

    if (content) {
      const margin = 10;
      const canvas = await html2canvas(content, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const contentY = 30;
      const maxHeight = pageHeight - contentY - margin;

      // Ajustar el ancho de la imagen respetando los márgenes
      const imgWidth = pageWidth - margin * 2;
      let imgHeight = (canvas.height * imgWidth) / canvas.width;

      // Si la imagen es más alta que el espacio disponible, escalar para que quepa en una página
      if (imgHeight > maxHeight)imgHeight = maxHeight;

      pdf.addImage(imgData, 'PNG', margin, contentY, imgWidth, imgHeight);
      pdf.save('citas_por_modalidad.pdf');
    } else {
      console.error("No se encontró el elemento con ID 'pdf-content'.");
    }
  }
}
