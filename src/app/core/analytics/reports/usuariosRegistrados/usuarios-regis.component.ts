import { Component, OnInit } from '@angular/core';
import { DataService } from 'src/app/shared/data/data.service';
import { routes } from 'src/app/shared/routes/routes';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { pageSelection, apiResultFormat, usuarioRegistrado } from 'src/app/shared/models/models';
import { ExportUtil } from 'src/app/shared/utils/export.util';
import { AuthService } from 'src/app/shared/auth/auth.service';

@Component({
  selector: 'app-usuarios-regis',
  templateUrl: './usuarios-regis.component.html',
  styleUrls: ['./usuarios-regis.component.scss']
})
export class UsuariosRegisComponent implements OnInit {
  public routes = routes;
  public usuariosList: Array<usuarioRegistrado> = [];
  dataSource!: MatTableDataSource<usuarioRegistrado>;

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

  constructor(public data: DataService, public auth: AuthService) {}

  ngOnInit() {
    this.getTableData();
  }

  private getTableData(): void {
    this.usuariosList = [];
    this.serialNumberArray = [];

    const params: any = { page: this.currentPage, per_page: this.pageSize };
    if (this.searchDataValue) params.search = this.searchDataValue;

    this.data.getUsuariosRegistrados(params).subscribe((resp) => {
      this.totalData = resp.total;
      this.usuariosList = resp.data;
      // Serial para visual
      this.serialNumberArray = this.usuariosList.map((_, i) => (this.currentPage - 1) * this.pageSize + i + 1);
      this.dataSource = new MatTableDataSource<usuarioRegistrado>(this.usuariosList);
      this.calculateTotalPages(this.totalData, this.pageSize);
    });
  }

  public searchData(value: any): void {
    this.searchDataValue = String(value || '').trim();
    this.currentPage = 1;
    this.getTableData();
  }

  public sortData(sort: Sort) {
    const data = this.usuariosList.slice();
    if (!sort.active || sort.direction === '') {
      this.usuariosList = data;
    } else {
      this.usuariosList = data.sort((a, b) => {
        const aValue = (a as any)[sort.active];
        const bValue = (b as any)[sort.active];
        return (aValue < bValue ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
      });
    }
  }

  public getMoreData(event: string): void {
    if (event == 'next' && this.currentPage < this.totalPages) {
      this.currentPage++;
      this.pageIndex = this.currentPage - 1;
      this.getTableData();
    } else if (event == 'previous' && this.currentPage > 1) {
      this.currentPage--;
      this.pageIndex = this.currentPage - 1;
      this.getTableData();
    }
  }

  public moveToPage(pageNumber: number): void {
    this.currentPage = pageNumber;
    this.pageIndex = this.currentPage - 1;
    this.getTableData();
  }

  public PageSize(): void {
    this.pageSelection = [];
    this.currentPage = 1;
    this.getTableData();
  }

  private calculateTotalPages(totalData: number, pageSize: number): void {
    this.pageNumberArray = [];
    this.totalPages = totalData / pageSize;
    if (this.totalPages % 1 != 0) {
      this.totalPages = Math.trunc(this.totalPages + 1);
    }
    for (var i = 1; i <= this.totalPages; i++) {
      const limit = pageSize * i;
      const skip = limit - pageSize;
      this.pageNumberArray.push(i);
      this.pageSelection.push({ skip: skip, limit: limit });
    }
  }

  public refresh(): void {
    this.getTableData();
  }

  inactivate(u: usuarioRegistrado): void {
    if (!u?.id) return;
    this.data.inactivateUser(u.id).subscribe(() => {
      u.deleted_at = new Date().toISOString();
    });
  }

  restore(u: usuarioRegistrado): void {
    if (!u?.id) return;
    this.data.restoreUser(u.id).subscribe(() => {
      u.deleted_at = null as any;
    });
  }

  public exportXLS(): void {
    const cols = [
      { key: 'id', header: '#' },
      { key: 'name', header: 'Nombre' },
      { key: 'surname', header: 'Apellidos' },
      { key: 'email', header: 'Email' },
      { key: 'roles', header: 'Roles' },
      { key: 'created_at', header: 'Fecha de Registro' },
    ];
    const rows = this.usuariosList.map(u => ({
      ...u,
      roles: (u.roles || []).join(', '),
    }));
    ExportUtil.toXLS(rows, cols, 'usuarios_registrados');
  }

  public exportCSV(): void {
    const cols = [
      { key: 'id', header: '#' },
      { key: 'name', header: 'Nombre' },
      { key: 'surname', header: 'Apellidos' },
      { key: 'email', header: 'Email' },
      { key: 'roles', header: 'Roles' },
      { key: 'created_at', header: 'Fecha de Registro' },
    ];
    const rows = this.usuariosList.map(u => ({
      ...u,
      roles: (u.roles || []).join(', '),
    }));
    ExportUtil.toCSV(rows, cols, 'usuarios_registrados');
  }
}
