import { Component, OnInit, ViewChild } from '@angular/core';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { DataService } from 'src/app/shared/data/data.service';
import { pageSelection, apiResultFormat, invoicereport } from 'src/app/shared/models/models';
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
  ChartComponent,
  ApexNonAxisChartSeries,
  ApexResponsive,
} from 'ng-apexcharts';
declare const ApexCharts: any;
import { ExportUtil } from 'src/app/shared/utils/export.util';
interface data {
  value: string ;
}
@Component({
  selector: 'app-invoice-reports',
  templateUrl: './invoice-reports.component.html',
  styleUrls: ['./invoice-reports.component.scss']
})
export class InvoiceReportsComponent implements OnInit {
  public routes = routes;
  public selectedValue !: string  ;
  public invoiceReports: Array<invoicereport> = [];
  dataSource!: MatTableDataSource<invoicereport>;

  public showFilter = false;
  public searchDataValue = '';
  public lastIndex = 0;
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

  // Filtros locales (fecha y cliente). Para grandes volúmenes migrar a backend.
  public fromDate?: Date;
  public toDate?: Date;

  // Configuración de gráficos (ApexCharts)
  @ViewChild('trendChart') trendChart?: ChartComponent;
  @ViewChild('statusChart') statusChart?: ChartComponent;
  @ViewChild('clientChart') clientChart?: ChartComponent;

  public trendSeries: ApexAxisChartSeries = [];
  public trendChartOptions: ApexChart = { id: 'invoices-trend', type: 'line', height: 250, toolbar: { show: false } } as ApexChart;
  public trendXAxis: ApexXAxis = { categories: [] };
  public trendYAxis: ApexYAxis = { labels: { formatter: (v) => '$' + v.toFixed(0) } };
  public trendDataLabels: ApexDataLabels = { enabled: false };
  public trendStroke: ApexStroke = { curve: 'smooth' };
  public trendGrid: ApexGrid = { strokeDashArray: 4 };

  public statusSeries: ApexNonAxisChartSeries = [];
  public statusChartOptions: ApexChart = { id: 'invoices-status', type: 'donut', height: 250 } as ApexChart;
  public statusLabels: string[] = [];
  public statusResponsive: ApexResponsive[] = [{ breakpoint: 480, options: { chart: { width: 200 }, legend: { show: false } } }];
  public statusLegend: ApexLegend = { position: 'bottom' };

  public clientSeries: ApexNonAxisChartSeries = [];
  public clientChartOptions: ApexChart = { id: 'invoices-client', type: 'pie', height: 250 } as ApexChart;
  public clientLabels: string[] = [];
  public clientLegend: ApexLegend = { position: 'bottom' };

  constructor(public data : DataService){

  }
  ngOnInit() {
    this.getTableData();
  }
  private getTableData(): void {
    // Se consume DataService y se pagina en el cliente.
    this.invoiceReports = [];
    this.serialNumberArray = [];

    this.data.getInvoiceReports().subscribe((data: apiResultFormat) => {
      this.totalData = data.totalData;
      data.data.map((res: invoicereport, index: number) => {
        const serialNumber = index + 1;
        if (index >= this.skip && serialNumber <= this.limit) {
        
          this.invoiceReports.push(res);
          this.serialNumberArray.push(serialNumber);
        }
      });
      this.dataSource = new MatTableDataSource<invoicereport>(this.invoiceReports);
      this.calculateTotalPages(this.totalData, this.pageSize);
      this.applyFiltersAndBuildCharts();
    });
  }
 // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public searchData(value: any): void {
    this.dataSource.filter = value.trim().toLowerCase();
    this.invoiceReports = this.dataSource.filteredData;
  }

  public sortData(sort: Sort) {
    const data = this.invoiceReports.slice();

    if (!sort.active || sort.direction === '') {
      this.invoiceReports = data;
    } else {
      this.invoiceReports = data.sort((a, b) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const aValue = (a as any)[sort.active];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
    /* eslint no-var: off */
    for (var i = 1; i <= this.totalPages; i++) {
      const limit = pageSize * i;
      const skip = limit - pageSize;
      this.pageNumberArray.push(i);
      this.pageSelection.push({ skip: skip, limit: limit });
    }
  }
  selectedList: data[] = [
    {value: 'Select Patient'},
    {value: 'Bernardo James'},
    {value: 'Galaviz Lalema'},
    {value: 'Tarah Williams'},
  ];

  public onFromDateChange(date: Date) {
    this.fromDate = date;
    this.applyFiltersAndBuildCharts();
  }
  public onToDateChange(date: Date) {
    this.toDate = date;
    this.applyFiltersAndBuildCharts();
  }
  public onClientChange() {
    this.applyFiltersAndBuildCharts();
  }

  private parseAmount(val: string): number {
    // Normaliza montos desde cadenas con símbolos
    if (!val) return 0;
    const n = Number(val.replace(/[^0-9.-]+/g, ''));
    return isNaN(n) ? 0 : n;
  }
  private parseDate(val: any): Date | undefined {
    // Acepta Date o cadena dd.mm.yyyy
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

  private filteredData(): invoicereport[] {
    // Filtros en memoria para tarjetas/gráficos y exportación
    const client = this.selectedValue && this.selectedValue !== 'Select Patient' ? this.selectedValue : undefined;
    const from = this.fromDate ? new Date(this.fromDate.setHours(0,0,0,0)) : undefined;
    const to = this.toDate ? new Date(this.toDate.setHours(23,59,59,999)) : undefined;
    return this.invoiceReports.filter((r) => {
      if (client && r.client !== client) return false;
      const d = this.parseDate(r.createdDate as unknown as string);
      if (from && d && d < from) return false;
      if (to && d && d > to) return false;
      return true;
    });
  }

  private applyFiltersAndBuildCharts(): void {
    const data = this.filteredData();
    // Tendencia por fecha de creación (suma de montos)
    const byDateMap = new Map<string, number>();
    data.forEach((r) => {
      const d = this.parseDate(r.createdDate as unknown as string);
      if (!d) return;
      const key = `${d.getFullYear()}-${('0' + (d.getMonth()+1)).slice(-2)}-${('0' + d.getDate()).slice(-2)}`;
      byDateMap.set(key, (byDateMap.get(key) || 0) + this.parseAmount(r.amount));
    });
    const sortedKeys = Array.from(byDateMap.keys()).sort();
    this.trendXAxis = { categories: sortedKeys };
    this.trendSeries = [{ name: 'Amount', data: sortedKeys.map((k) => byDateMap.get(k) || 0) }];

    // Por estado
    const statusMap = new Map<string, number>();
    data.forEach((r) => statusMap.set(r.status, (statusMap.get(r.status) || 0) + 1));
    this.statusLabels = Array.from(statusMap.keys());
    this.statusSeries = this.statusLabels.map((k) => statusMap.get(k) || 0);

    // Por cliente
    const clientMap = new Map<string, number>();
    data.forEach((r) => clientMap.set(r.client, (clientMap.get(r.client) || 0) + 1));
    this.clientLabels = Array.from(clientMap.keys());
    this.clientSeries = this.clientLabels.map((k) => clientMap.get(k) || 0);
  }

  public exportCSV(): void {
    const columns = [
      { key: 'invoiceNumber', header: 'Invoice #' },
      { key: 'client', header: 'Client' },
      { key: 'createdDate', header: 'Created' },
      { key: 'dueDate', header: 'Due' },
      { key: 'amount', header: 'Amount' },
      { key: 'status', header: 'Status' },
    ];
    ExportUtil.toCSV(this.filteredData(), columns, 'invoice-report');
  }

  public async exportPDF(): Promise<void> {
    const images: string[] = [];
    try {
      const ids = ['invoices-trend', 'invoices-status', 'invoices-client'];
      for (const id of ids) {
        const res = await this.getChartDataURI(id);
        if (res) images.push(`<img style=\"max-width:100%\" src=\"${res}\"/>`);
      }
    } catch {}

    const rows = this.filteredData()
      .map((r) => `<tr>
        <td>${r.invoiceNumber}</td>
        <td>${r.client}</td>
        <td>${r.createdDate}</td>
        <td>${r.dueDate}</td>
        <td>${r.amount}</td>
        <td>${r.status}</td>
      </tr>`)
      .join('');
    const html = `
      <div style=\"font-family:Arial, Helvetica, sans-serif;\">\n        <h2 style=\"margin:0 0 8px;\">Invoice Report</h2>\n        <div style=\"font-size:12px;color:#444;margin-bottom:12px;\">\n          ${this.selectedValue && this.selectedValue !== 'Select Patient' ? `Patient: <b>${this.selectedValue}</b> · ` : ''}
          ${this.fromDate ? `From: <b>${this.fromDate.toLocaleDateString()}</b> · ` : ''}
          ${this.toDate ? `To: <b>${this.toDate.toLocaleDateString()}</b>` : ''}
        </div>\n        <div style=\"display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;\">\n          ${images.map((i) => `<div>${i}</div>`).join('')}\n        </div>\n        <h3 style=\"margin:16px 0 6px;\">Detalle</h3>\n        <table style=\"width:100%;border-collapse:collapse;font-size:12px;\">\n          <thead>\n            <tr>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Invoice #</th>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Client</th>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Created</th>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Due</th>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Amount</th>\n              <th style=\"text-align:left;border-bottom:1px solid #ccc;padding:6px;\">Status</th>\n            </tr>\n          </thead>\n          <tbody>${rows}</tbody>\n        </table>\n      </div>`;
    ExportUtil.printHTML(html, 'Invoice Report');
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
