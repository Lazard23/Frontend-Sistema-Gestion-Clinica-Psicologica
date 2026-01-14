import { Component, OnInit, ViewChild } from '@angular/core';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { DataService } from 'src/app/shared/data/data.service';
import { pageSelection, apiResultFormat, exponsesreport } from 'src/app/shared/models/models';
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
  selector: 'app-expense-reports',
  templateUrl: './expense-reports.component.html',
  styleUrls: ['./expense-reports.component.scss']
})
export class ExpenseReportsComponent implements OnInit{
  public routes = routes;
  public selectedValue !: string  ;
  public expenseReports: Array<exponsesreport> = [];
  dataSource!: MatTableDataSource<exponsesreport>;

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

  // Filtros locales (fecha y "purchase by").
  public fromDate?: Date;
  public toDate?: Date;

  // Configuración de gráficos (ApexCharts)
  @ViewChild('trendChart') trendChart?: ChartComponent;
  @ViewChild('statusChart') statusChart?: ChartComponent;
  @ViewChild('paymentChart') paymentChart?: ChartComponent;

  public trendSeries: ApexAxisChartSeries = [];
  public trendChartOptions: ApexChart = { id: 'expenses-trend', type: 'line', height: 250, toolbar: { show: false } } as ApexChart;
  public trendXAxis: ApexXAxis = { categories: [] };
  public trendYAxis: ApexYAxis = { labels: { formatter: (v) => '$' + v.toFixed(0) } };
  public trendDataLabels: ApexDataLabels = { enabled: false };
  public trendStroke: ApexStroke = { curve: 'smooth' };
  public trendGrid: ApexGrid = { strokeDashArray: 4 };

  public statusSeries: ApexNonAxisChartSeries = [];
  public statusChartOptions: ApexChart = { id: 'expenses-status', type: 'donut', height: 250 } as ApexChart;
  public statusLabels: string[] = [];
  public statusResponsive: ApexResponsive[] = [{ breakpoint: 480, options: { chart: { width: 200 }, legend: { show: false } } }];
  public statusLegend: ApexLegend = { position: 'bottom' };

  public paymentSeries: ApexNonAxisChartSeries = [];
  public paymentChartOptions: ApexChart = { id: 'expenses-payment', type: 'pie', height: 250 } as ApexChart;
  public paymentLabels: string[] = [];
  public paymentLegend: ApexLegend = { position: 'bottom' };

  constructor(public data : DataService){

  }
  ngOnInit() {
    this.getTableData();
  }
  private getTableData(): void {
    // Nota: el dataset completo se trae vía DataService y se pagina en cliente.
    // Si crece, considerar mover paginación/filtrado al backend.
    this.expenseReports = [];
    this.serialNumberArray = [];

    this.data.getExpenseReports().subscribe((data: apiResultFormat) => {
      this.totalData = data.totalData;
      data.data.map((res: exponsesreport, index: number) => {
        const serialNumber = index + 1;
        if (index >= this.skip && serialNumber <= this.limit) {
          
          this.expenseReports.push(res);
          this.serialNumberArray.push(serialNumber);
        }
      });
      this.dataSource = new MatTableDataSource<exponsesreport>(this.expenseReports);
      this.calculateTotalPages(this.totalData, this.pageSize);
      this.applyFiltersAndBuildCharts();
    });
  }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public searchData(value: any): void {
    this.dataSource.filter = value.trim().toLowerCase();
    this.expenseReports = this.dataSource.filteredData;
  }

  public sortData(sort: Sort) {
    const data = this.expenseReports.slice();

    if (!sort.active || sort.direction === '') {
      this.expenseReports = data;
    } else {
      this.expenseReports = data.sort((a, b) => {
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
    {value: 'Select Purchase by'},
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
  public onPurchaseByChange() {
    this.applyFiltersAndBuildCharts();
  }

  private parseAmount(val: string): number {
    // Limpia símbolos y convierte a número (ej. "$1,234.00")
    if (!val) return 0;
    const n = Number(val.replace(/[^0-9.-]+/g, ''));
    return isNaN(n) ? 0 : n;
  }
  private parseDate(val: any): Date | undefined {
    // Acepta Date o cadenas con formato dd.mm.yyyy
    if (!val) return undefined;
    if (val instanceof Date) return val;
    // Expecting formats like '04.10.2022'
    const m = String(val).match(/(\d{2})[./-](\d{2})[./-](\d{4})/);
    if (m) {
      const [_, d, mo, y] = m;
      return new Date(Number(y), Number(mo) - 1, Number(d));
    }
    const asDate = new Date(val);
    return isNaN(asDate.getTime()) ? undefined : asDate;
  }

  private filteredData(): exponsesreport[] {
    // Aplica filtros en memoria para alimentar las tarjetas/gráficos
    if (this.fromDate && this.toDate && this.toDate < this.fromDate) {
      const temp = this.fromDate;
      this.fromDate = this.toDate;
      this.toDate = temp;
    }
    const by = this.selectedValue && this.selectedValue !== 'Select Purchase by' ? this.selectedValue : undefined;
    const from = this.fromDate ? new Date(this.fromDate.setHours(0,0,0,0)) : undefined;
    const to = this.toDate ? new Date(this.toDate.setHours(23,59,59,999)) : undefined;
    return this.expenseReports.filter((r) => {
      if (by && r.purchaseBy !== by) return false;
      const d = this.parseDate(r.date as unknown as string);
      if (from && d && d < from) return false;
      if (to && d && d > to) return false;
      return true;
    });
  }

  private applyFiltersAndBuildCharts(): void {
    if (this.fromDate && this.toDate && this.toDate < this.fromDate) {
      const temp = this.fromDate;
      this.fromDate = this.toDate;
      this.toDate = temp;
    }
    const data = this.filteredData();
    // Tendencia por fecha (suma de montos)
    const byDateMap = new Map<string, number>();
    data.forEach((r) => {
      const d = this.parseDate(r.date as unknown as string);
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

    // Por método de pago
    const payMap = new Map<string, number>();
    data.forEach((r) => payMap.set(r.paidBy, (payMap.get(r.paidBy) || 0) + 1));
    this.paymentLabels = Array.from(payMap.keys());
    this.paymentSeries = this.paymentLabels.map((k) => payMap.get(k) || 0);
  }

  public exportCSV(): void {
    const columns = [
      { key: 'item', header: 'Item' },
      { key: 'purchaseFrom', header: 'Purchase From' },
      { key: 'purchaseBy', header: 'Purchase By' },
      { key: 'paidBy', header: 'Paid By' },
      { key: 'date', header: 'Date' },
      { key: 'amount', header: 'Amount' },
      { key: 'status', header: 'Status' },
    ];
    ExportUtil.toCSV(this.filteredData(), columns, 'expense-report');
  }

  public async exportPDF(): Promise<void> {
    // Construye HTML imprimible e incrusta imágenes de los gráficos
    const images: string[] = [];
    try {
      const ids = ['expenses-trend', 'expenses-status', 'expenses-payment'];
      for (const id of ids) {
        const res = await this.getChartDataURI(id);
        if (res) images.push(`<img style="max-width:100%" src="${res}"/>`);
      }
    } catch {}

    const rows = this.filteredData()
      .map((r) => `<tr>
        <td>${r.item}</td>
        <td>${r.purchaseFrom}</td>
        <td>${r.purchaseBy}</td>
        <td>${r.paidBy}</td>
        <td>${r.date}</td>
        <td>${r.amount}</td>
        <td>${r.status}</td>
      </tr>`)
      .join('');
    const html = `
      <div style="font-family:Arial, Helvetica, sans-serif;">
        <h2 style="margin:0 0 8px;">Expense Report</h2>
        <div style="font-size:12px;color:#444;margin-bottom:12px;">
          ${this.selectedValue && this.selectedValue !== 'Select Purchase by' ? `Purchase By: <b>${this.selectedValue}</b> · ` : ''}
          ${this.fromDate ? `From: <b>${this.fromDate.toLocaleDateString()}</b> · ` : ''}
          ${this.toDate ? `To: <b>${this.toDate.toLocaleDateString()}</b>` : ''}
        </div>
        <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;">
          ${images.map((i) => `<div>${i}</div>`).join('')}
        </div>
        <h3 style="margin:16px 0 6px;">Detalle</h3>
        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <thead>
            <tr>
              <th style="text-align:left;border-bottom:1px solid #ccc;padding:6px;">Item</th>
              <th style="text-align:left;border-bottom:1px solid #ccc;padding:6px;">Purchase From</th>
              <th style="text-align:left;border-bottom:1px solid #ccc;padding:6px;">Purchase By</th>
              <th style="text-align:left;border-bottom:1px solid #ccc;padding:6px;">Paid By</th>
              <th style="text-align:left;border-bottom:1px solid #ccc;padding:6px;">Date</th>
              <th style="text-align:left;border-bottom:1px solid #ccc;padding:6px;">Amount</th>
              <th style="text-align:left;border-bottom:1px solid #ccc;padding:6px;">Status</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
    ExportUtil.printHTML(html, 'Expense Report');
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
