import { Component, OnInit } from '@angular/core';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexStroke,
  ApexXAxis,
  ApexYAxis,
  ApexGrid,
  ApexLegend,
} from 'ng-apexcharts';
import { CitasConvscanService } from './citas-convscan.service';
import { AppointmentService } from 'src/app/medical/appointment/service/appointment.service';
import { DoctorService } from 'src/app/medical/doctors/service/doctor.service';
import { PatientMService } from 'src/app/medical/patient-m/service/patient-m.service';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { environment } from 'src/environments/environment.development';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-citas-convscan',
  templateUrl: './citas-convscan.component.html',
  styleUrls: ['./citas-convscan.component.scss'],
})
export class CitasConvscanComponent implements OnInit {
  fromDate?: Date;
  toDate?: Date;
  isLoading = false;

  // filtros
  specialityId: string | null = null;
  doctorId: string | null = null;
  patientId: string | null = null;

  specialities: Array<{ id: number; name: string }> = [];
  doctors: Array<{ id: number; full_name?: string; name?: string; surname?: string }> = [];
  patients: Array<{ id: number; full_name?: string; name?: string; surname?: string }> = [];

  totals = { confirmed: 0, cancelled: 0 };
  byMonth: Array<{ month: string; confirmed: number; cancelled: number }> = [];

  // Bar/line chart for by_month
  public monthlySeries: ApexAxisChartSeries = [];
  public monthlyChart: ApexChart = { id: 'convscan-monthly', type: 'bar', height: 300, toolbar: { show: false } } as ApexChart;
  public monthlyXAxis: ApexXAxis = { categories: [] };
  public monthlyYAxis: ApexYAxis = { labels: { formatter: (v) => v.toFixed(0) } };
  public monthlyDataLabels: ApexDataLabels = { enabled: false };
  public monthlyStroke: ApexStroke = { show: true, width: 2 };
  public monthlyGrid: ApexGrid = { strokeDashArray: 4 };
  public monthlyLegend: ApexLegend = { position: 'bottom' };

  constructor(
    private svc: CitasConvscanService,
    private apptSvc: AppointmentService,
    private doctorSvc: DoctorService,
    private patientSvc: PatientMService,
    private http: HttpClient
  ) { }

  ngOnInit(): void {
    const now = new Date();
    this.fromDate = new Date(now.getFullYear(), 0, 1);
    this.toDate = now;
    this.loadFilters();
    this.refresh();
  }

  loadFilters(): void {
    this.apptSvc.listConfig().subscribe((res: any) => {
      this.specialities = res?.specialities ?? [];
    });
    this.doctorSvc.listDoctors().subscribe((res: any) => {
      this.doctors = res?.users?.data ?? [];
    });
    this.patientSvc.listPatients(1, '').subscribe((res: any) => {
      this.patients = res?.patients?.data ?? [];
    });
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
    if (this.specialityId) params.speciality_id = this.specialityId;
    if (this.doctorId) params.doctor_id = this.doctorId;
    if (this.patientId) params.patient_id = this.patientId;
    this.svc.getConfirmedVsCancelled(params).subscribe({
      next: (res) => {
        this.totals = res?.totals ?? { confirmed: 0, cancelled: 0 };
        this.byMonth = res?.by_month ?? [];
        const cats = this.byMonth.map((r) => r.month);
        this.monthlyXAxis = { categories: cats };
        this.monthlySeries = [
          { name: 'Confirmadas', data: this.byMonth.map((r) => r.confirmed) },
          { name: 'Canceladas', data: this.byMonth.map((r) => r.cancelled) },
        ];
        this.isLoading = false;
      },
      error: () => { this.isLoading = false; },
      complete: () => (this.isLoading = false),
    });
  }

  exportConfirmedVsCancelled() {
    if (this.fromDate && this.toDate && this.toDate < this.fromDate) {
      const temp = this.fromDate;
      this.fromDate = this.toDate;
      this.toDate = temp;
    }
    const params: { from?: string; to?: string } = {};
    if (this.fromDate) params.from = this.fromDate.toISOString().slice(0, 10);
    if (this.toDate) params.to = this.toDate.toISOString().slice(0, 10);

    const url = `${environment.URL_SERVICIOS}/appointment/confirmed-cancelled/export-xlsx`;

    this.http.get(url, { params, responseType: 'blob' })
      .subscribe((response: Blob) => {
        const blob = new Blob([response], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.download = 'confirmadas_vs_canceladas.xlsx';
        link.click();
        window.URL.revokeObjectURL(link.href);
      }, error => {
        console.error('Error durante la exportación: ', error);
      });
  }

  async exportPDF(): Promise<void> {
    const pdf = new jsPDF();
    const content = document.getElementById('pdf-content');
    pdf.setFontSize(20);

    const title = 'Informe de Citas Confirmadas vs Canceladas';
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
        pdf.save('citas_confirmadas_vs_canceladas.pdf');
    } else console.error("No se encontró el elemento con ID 'pdf-content'.");
}
}