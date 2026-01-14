import { Component, OnInit } from '@angular/core';
import { CitasPsicoService } from './citas-psico.service';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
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
    this.top = Math.max(1, this.top);
    if (this.fromDate && this.toDate && this.toDate < this.fromDate) {
      const temp = this.fromDate;
      this.fromDate = this.toDate;
      this.toDate = temp;
    }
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
    this.top = Math.max(1, this.top);
    if (this.fromDate && this.toDate && this.toDate < this.fromDate) {
      const temp = this.fromDate;
      this.fromDate = this.toDate;
      this.toDate = temp;
    }
    const params: any = { top: this.top };
    if (this.fromDate) params.from = this.fromDate.toISOString().slice(0, 10);
    if (this.toDate) params.to = this.toDate.toISOString().slice(0, 10);

    this.svc.exportProductivityXlsx(params).subscribe((blob) => {
    this.downloadBlob(blob, `citas_atendidas_por_doctor_${new Date().toISOString().slice(0, 19)}.xlsx`);
    });
  }

    async exportPDF(): Promise<void> {
    const pdf = new jsPDF();
    const content = document.getElementById('pdf-content');
    pdf.setFontSize(20);

    // Centrar el título calculando la posición X según el ancho de la página y el ancho del texto
    const title = 'Informe de Citas Atendidas por Psicólogo';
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
      pdf.save('citas_por_psicologo.pdf');
    } else console.error("No se encontró el elemento con ID 'pdf-content'.");
    }
  }
