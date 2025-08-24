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
import { ExportUtil } from 'src/app/shared/utils/export.util';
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
    let chartImg = '';
    try {
      // @ts-ignore
      const res = await (window as any).ApexCharts.exec('convscan-monthly', 'dataURI');
      if (res?.imgURI) chartImg = `<img style=\"max-width:100%\" src=\"${res.imgURI}\"/>`;
    } catch { }

    const rows = this.byMonth
      .map((r) => `<tr><td>${r.month}</td><td>${r.confirmed}</td><td>${r.cancelled}</td></tr>`)
      .join('');
    const html = `
      <div style=\"font-family:Arial, Helvetica, sans-serif;\">\n        <h2 style=\"margin:0 0 8px;\">Citas Confirmadas vs Canceladas</h2>\n        <div style=\"font-size:12px;color:#444;margin-bottom:12px;\">\n          ${this.fromDate ? `Desde: <b>${this.fromDate.toLocaleDateString()}</b> · ` : ''}
          ${this.toDate ? `Hasta: <b>${this.toDate.toLocaleDateString()}</b>` : ''}
          · Confirmadas: <b>${this.totals.confirmed}</b>\n          · Canceladas: <b>${this.totals.cancelled}</b>\n        </div>\n        ${chartImg ? `<div style=\\\"margin:10px 0\\\">${chartImg}</div>` : ''}\n        <h3 style=\"margin:16px 0 6px;\">Detalle mensual</h3>\n        <table style=\"width:100%;border-collapse:collapse;font-size:12px;\"> \n          <thead>\n            <tr>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Mes</th>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Confirmadas</th>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Canceladas</th>\n            </tr>\n          </thead>\n          <tbody>${rows}</tbody>\n        </table>\n      </div>`;
    ExportUtil.printHTML(html, 'Citas Confirmadas vs Canceladas');
  }
}
