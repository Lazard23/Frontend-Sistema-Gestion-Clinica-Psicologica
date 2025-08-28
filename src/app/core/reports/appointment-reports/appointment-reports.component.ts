import { Component, OnInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { Sort } from '@angular/material/sort';
import { DataService } from 'src/app/shared/data/data.service';
import { apiResultFormat, pageSelection } from 'src/app/shared/models/models';
import { routes } from 'src/app/shared/routes/routes';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexStroke,
  ApexXAxis,
  ApexYAxis,
  ApexGrid,
  ApexLegend,
  ApexNonAxisChartSeries,
  ApexResponsive,
} from 'ng-apexcharts';
import { ExportUtil } from 'src/app/shared/utils/export.util';
declare const ApexCharts: any;

interface AppointmentReport {
  id: string;
  patient: string;
  doctor: string;
  speciality: string;
  date: string; // dd.mm.yyyy
  status: string; // Attended|Pending|Cancelled
}

@Component({
  selector: 'app-appointment-reports',
  templateUrl: './appointment-reports.component.html',
  styleUrls: ['./appointment-reports.component.scss'],
})
export class AppointmentReportsComponent implements OnInit {
  public routes = routes;
  public appointmentReports: AppointmentReport[] = [];
  dataSource!: MatTableDataSource<AppointmentReport>;

  public searchDataValue = '';
  public pageSize = 10;
  public totalData = 0;
  public skip = 0;
  public limit: number = this.pageSize;
  public pageIndex = 0;
  public serialNumberArray: Array<number> = [];
  public currentPage = 1;
  public pageNumberArray: Array<number> = [];
  public pageSelection: Array<pageSelection> = [];
  public totalPages = 0;

  // Filtros (en cliente). Idealmente en el futuro estos filtros se podrían
  // enviar al backend para datasets grandes.
  public patientFilter?: string;
  public doctorFilter?: string;
  public fromDate?: Date;
  public toDate?: Date;

  // Configuración de gráficos (ApexCharts).
  public trendSeries: ApexAxisChartSeries = [];
  public trendChartOptions: ApexChart = { id: 'appts-trend', type: 'line', height: 250, toolbar: { show: false } } as ApexChart;
  public trendXAxis: ApexXAxis = { categories: [] };
  public trendYAxis: ApexYAxis = { labels: { formatter: (v) => v.toFixed(0) } };
  public trendDataLabels: ApexDataLabels = { enabled: false };
  public trendStroke: ApexStroke = { curve: 'smooth' };
  public trendGrid: ApexGrid = { strokeDashArray: 4 };

  public statusSeries: ApexNonAxisChartSeries = [];
  public statusChartOptions: ApexChart = { id: 'appts-status', type: 'donut', height: 250 } as ApexChart;
  public statusLabels: string[] = [];
  public statusResponsive: ApexResponsive[] = [{ breakpoint: 480, options: { chart: { width: 200 }, legend: { show: false } } }];
  public statusLegend: ApexLegend = { position: 'bottom' };

  public specialitySeries: ApexNonAxisChartSeries = [];
  public specialityChartOptions: ApexChart = { id: 'appts-speciality', type: 'pie', height: 250 } as ApexChart;
  public specialityLabels: string[] = [];
  public specialityLegend: ApexLegend = { position: 'bottom' };

  constructor(private data: DataService) {}

  ngOnInit(): void {
    this.getTableData();
  }

  private getTableData(): void {
    // Importante: DataService retorna todo y acá se pagina/filtra en cliente.
    // Para grandes volúmenes, migrar a paginación server-side.
    this.appointmentReports = [];
    this.serialNumberArray = [];
    const params: any = {};
    if (this.fromDate) params.from = this.fromDate.toISOString().slice(0, 10);
    if (this.toDate) params.to = this.toDate.toISOString().slice(0, 10);
    // Nota: patient/doctor filters son por nombre en frontend, en backend lo ideal es id
    this.data.getAppointmentReports(params).subscribe((res: apiResultFormat) => {
      this.totalData = res.totalData;
      res.data.map((r: AppointmentReport, index: number) => {
        const serialNumber = index + 1;
        if (index >= this.skip && serialNumber <= this.limit) {
          this.appointmentReports.push(r);
          this.serialNumberArray.push(serialNumber);
        }
      });
      this.dataSource = new MatTableDataSource<AppointmentReport>(this.appointmentReports);
      this.calculateTotalPages(this.totalData, this.pageSize);
      this.applyFiltersAndBuildCharts();
    });
  }

  public searchData(value: string): void {
    this.dataSource.filter = value.trim().toLowerCase();
    this.appointmentReports = this.dataSource.filteredData;
  }

  public sortData(sort: Sort) {
    const data = this.appointmentReports.slice();
    if (!sort.active || sort.direction === '') {
      this.appointmentReports = data;
    } else {
      this.appointmentReports = data.sort((a: any, b: any) => {
        const aValue = (a as any)[sort.active];
        const bValue = (b as any)[sort.active];
        return (aValue < bValue ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
      });
    }
  }

  public getMoreData(event: string): void {
    if (event == 'next') {
      this.currentPage++;
      this.pageIndex = this.currentPage - 1;
      this.limit += this.pageSize;
      this.skip = this.pageSize * this.pageIndex;
      this.getTableData();
    } else if (event == 'previous') {
      this.currentPage--;
      this.pageIndex = this.currentPage - 1;
      this.limit -= this.pageSize;
      this.skip = this.pageSize * this.pageIndex;
      this.getTableData();
    }
  }

  public moveToPage(pageNumber: number): void {
    this.currentPage = pageNumber;
    this.skip = this.pageSelection[pageNumber - 1].skip;
    this.limit = this.pageSelection[pageNumber - 1].limit;
    if (pageNumber > this.currentPage) {
      this.pageIndex = pageNumber - 1;
    } else if (pageNumber < this.currentPage) {
      this.pageIndex = pageNumber + 1;
    }
    this.getTableData();
  }

  public PageSize(): void {
    this.pageSelection = [];
    this.limit = this.pageSize;
    this.skip = 0;
    this.currentPage = 1;
    this.getTableData();
  }

  private calculateTotalPages(totalData: number, pageSize: number): void {
    this.pageNumberArray = [];
    this.totalPages = totalData / pageSize;
    if (this.totalPages % 1 != 0) {
      this.totalPages = Math.trunc(this.totalPages + 1);
    }
    for (let i = 1; i <= this.totalPages; i++) {
      const limit = pageSize * i;
      const skip = limit - pageSize;
      this.pageNumberArray.push(i);
      this.pageSelection.push({ skip: skip, limit: limit });
    }
  }

  // Filters and charts
  public onPatientChange(value: string) {
    this.patientFilter = value || undefined;
    this.applyFiltersAndBuildCharts();
  }
  public onDoctorChange(value: string) {
    this.doctorFilter = value || undefined;
    this.applyFiltersAndBuildCharts();
  }
  public onFromDateChange(date: Date) {
    this.fromDate = date;
    this.getTableData();
  }
  public onToDateChange(date: Date) {
    this.toDate = date;
    this.getTableData();
  }

  private parseDate(val: any): Date | undefined {
    // Permite formatos dd.mm.yyyy o Date nativo
    if (!val) return undefined;
    if (val instanceof Date) return val;
    const m = String(val).match(/(\d{2})[./-](\d{2})[./-](\d{4})/);
    if (m) {
      const [_, d, mo, y] = m;
      return new Date(Number(y), Number(mo) - 1, Number(d));
    }
    const asDate = new Date(val);
    return isNaN(asDate.getTime()) ? undefined : asDate;
  }

  private filteredData(): AppointmentReport[] {
    // Filtrado básico en memoria para alimentar las tarjetas/gráficos
    const from = this.fromDate ? new Date(this.fromDate.setHours(0, 0, 0, 0)) : undefined;
    const to = this.toDate ? new Date(this.toDate.setHours(23, 59, 59, 999)) : undefined;
    return this.appointmentReports.filter((r) => {
      if (this.patientFilter && !r.patient.toLowerCase().includes(this.patientFilter.toLowerCase())) return false;
      if (this.doctorFilter && !r.doctor.toLowerCase().includes(this.doctorFilter.toLowerCase())) return false;
      const d = this.parseDate(r.date);
      if (from && d && d < from) return false;
      if (to && d && d > to) return false;
      return true;
    });
  }

  private applyFiltersAndBuildCharts(): void {
    const data = this.filteredData();
    // Tendencia (conteo por fecha)
    const byDate = new Map<string, number>();
    data.forEach((r) => {
      const d = this.parseDate(r.date);
      if (!d) return;
      const key = `${d.getFullYear()}-${('0' + (d.getMonth() + 1)).slice(-2)}-${('0' + d.getDate()).slice(-2)}`;
      byDate.set(key, (byDate.get(key) || 0) + 1);
    });
    const keys = Array.from(byDate.keys()).sort();
    this.trendXAxis = { categories: keys };
    this.trendSeries = [{ name: 'Appointments', data: keys.map((k) => byDate.get(k) || 0) }];

    // Por estado
    const statusMap = new Map<string, number>();
    data.forEach((r) => statusMap.set(r.status, (statusMap.get(r.status) || 0) + 1));
    this.statusLabels = Array.from(statusMap.keys());
    this.statusSeries = this.statusLabels.map((k) => statusMap.get(k) || 0);

    // Por especialidad
    const specMap = new Map<string, number>();
    data.forEach((r) => specMap.set(r.speciality, (specMap.get(r.speciality) || 0) + 1));
    this.specialityLabels = Array.from(specMap.keys());
    this.specialitySeries = this.specialityLabels.map((k) => specMap.get(k) || 0);
  }

  public exportCSV(): void {
    const columns = [
      { key: 'id', header: 'ID' },
      { key: 'patient', header: 'Patient' },
      { key: 'doctor', header: 'Doctor' },
      { key: 'speciality', header: 'Speciality' },
      { key: 'date', header: 'Date' },
      { key: 'status', header: 'Status' },
    ];
    ExportUtil.toCSV(this.filteredData(), columns, 'appointment-report');
  }

  public async exportPDF(): Promise<void> {
    // Se exportan imágenes de los gráficos usando ApexCharts.exec('dataURI')
    const images: string[] = [];
    try {
      for (const id of ['appts-trend', 'appts-status', 'appts-speciality']) {
        const res = await this.getChartDataURI(id);
        if (res) images.push(`<img style=\"max-width:100%\" src=\"${res}\"/>`);
      }
    } catch {}

    const rows = this.filteredData()
      .map(
        (r) => `<tr><td>${r.id}</td><td>${r.patient}</td><td>${r.doctor}</td><td>${r.speciality}</td><td>${r.date}</td><td>${r.status}</td></tr>`
      )
      .join('');
    const html = `
      <div style=\"font-family:Arial, Helvetica, sans-serif;\">
        <h2 style=\"margin:0 0 8px;\">Appointments Report</h2>
        <div style=\"font-size:12px;color:#444;margin-bottom:12px;\">
          ${this.patientFilter ? `Patient: <b>${this.patientFilter}</b> · ` : ''}
          ${this.doctorFilter ? `Doctor: <b>${this.doctorFilter}</b> · ` : ''}
          ${this.fromDate ? `From: <b>${this.fromDate.toLocaleDateString()}</b> · ` : ''}
          ${this.toDate ? `To: <b>${this.toDate.toLocaleDateString()}</b>` : ''}
        </div>
        <div style=\"display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;\">${images
          .map((i) => `<div>${i}</div>`)
          .join('')}</div>
        <h3 style=\"margin:16px 0 6px;\">Detalle</h3>
        <table style=\"width:100%;border-collapse:collapse;font-size:12px;\"> 
          <thead>
            <tr>
              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">ID</th>
              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Patient</th>
              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Doctor</th>
              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Speciality</th>
              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Date</th>
              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Status</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
    ExportUtil.printHTML(html, 'Appointments Report');
  }

  private async getChartDataURI(id: string): Promise<string | undefined> {
    if (typeof ApexCharts === 'undefined' || !ApexCharts?.exec) return undefined;
    try {
      const res = await ApexCharts.exec(id, 'dataURI');
      return res?.imgURI as string | undefined;
    } catch {
      return undefined;
    }
  }
}
