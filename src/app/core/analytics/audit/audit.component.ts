import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './audit.component.html',
  styleUrls: ['./audit.component.scss']
})
export class AuditComponent implements OnInit {
  searchDataValue: string = '';
  currentPage: number = 1;
  pageSize: number = 10;
  totalData: number = 0;
  skip: number = 0;

  logs: any[] = [];
  auditLogs: any[] = [];
  pageNumberArray: number[] = [];

  // Variables unificadas para filtro de fecha
  startDate: string = '';
  endDate: string = '';

  ngOnInit(): void {
    // Datos de ejemplo (mock)
    this.logs = [
      { user: 'admin', event: 'LOGIN', date: '2025-08-04T08:00:00', detail: 'Ingreso al sistema' },
      {
        user: 'jdoe',
        event: 'EDIT',
        date: '2025-08-03T12:00:00',
        detail: 'Editó paciente Juan Pérez'
      },
      { user: 'maria', event: 'DELETE', date: '2025-08-01T15:30:00', detail: 'Eliminó cita 45' },
      { user: 'pedro', event: 'VIEW', date: '2025-07-30T10:15:00', detail: 'Visualizó historial' },
      { user: 'lucia', event: 'LOGIN', date: '2025-07-29T09:00:00', detail: 'Ingreso al sistema' },
      { user: 'carlos', event: 'EDIT', date: '2025-07-28T11:00:00', detail: 'Editó ficha médica' },
      {
        user: 'ana',
        event: 'DELETE',
        date: '2025-07-27T16:45:00',
        detail: 'Eliminó usuario inactivo'
      }
    ];

    this.applyFilters();
  }

  applyFilters(): void {
    const search = this.searchDataValue.toLowerCase();
    const from = this.startDate ? new Date(this.startDate) : null;
    const to = this.endDate ? new Date(this.endDate) : null;

    let filtered = this.logs.filter((log) => {
      const logDate = new Date(log.date);
      const matchesSearch =
        log.user.toLowerCase().includes(search) ||
        log.detail.toLowerCase().includes(search) ||
        log.event.toLowerCase().includes(search);
      const matchesDate = (!from || logDate >= from) && (!to || logDate <= to);
      return matchesSearch && matchesDate;
    });

    // Ordenar por fecha descendente
    filtered = filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    this.totalData = filtered.length;

    // Paginación
    this.updatePageData(filtered);
    this.updatePageNumbers();
  }

  updatePageData(filteredLogs: any[]) {
    const start = (this.currentPage - 1) * this.pageSize;
    this.auditLogs = filteredLogs.slice(start, start + this.pageSize);
    this.skip = start;
  }

  updatePageNumbers(): void {
    const pages = Math.ceil(this.totalData / this.pageSize);
    this.pageNumberArray = Array.from({ length: pages }, (_, i) => i + 1);
  }

  searchData(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  PageSize(): void {
    this.pageSize = 10;
    this.currentPage = 1;
    this.applyFilters();
  }

  moveToPage(page: number): void {
    this.currentPage = page;
    this.applyFilters();
  }

  getMoreData(direction: 'next' | 'previous'): void {
    if (direction === 'next' && this.currentPage < this.pageNumberArray.length) {
      this.currentPage++;
    } else if (direction === 'previous' && this.currentPage > 1) {
      this.currentPage--;
    }
    this.applyFilters();
  }

  filterByDate(): void {
    this.currentPage = 1;
    this.applyFilters();
  }
}
