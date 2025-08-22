import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuditService } from './audit.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './audit.component.html',
  styleUrls: ['./audit.component.scss']
})
export class AuditComponent implements OnInit {
  // Estado/paginación de la tabla (server-side)
  currentPage: number = 1;
  pageSize: number = 10;
  totalData: number = 0;
  totalAll: number = 0;
  skip: number = 0;

  auditLogs: any[] = [];
  pageNumberArray: number[] = [];
  visiblePages: (number | string)[] = [];
  // Cursor simple para ventana por defecto: permite cargar más antiguos
  oldestIdSeen: number | null = null;
  beforeId: number | null = null;
  windowed: boolean = false;

  // Variables unificadas para filtro de fecha
  startDate: string = '';
  endDate: string = '';

  // Filtros extra
  methodFilter: string = '';
  statusFilter: string = '';
  actorEmail: string = '';

  // Vista: detalles técnicos (para equipo técnico)
  showTechDetails: boolean = false;

  // Datos de apoyo
  errors4xx: number = 0;
  errors5xx: number = 0;
  success2xx: number = 0;
  // Estado de carga. El backend maneja la ventana por defecto y límites de rango.
  isLoading: boolean = false;

  get dateRangeSelected(): boolean {
    return !!this.startDate && !!this.endDate;
  }
  get hasData(): boolean {
    return (this.totalData || 0) > 0;
  }

  constructor(private auditService: AuditService) {}

  ngOnInit(): void {
    // Cargar ventana por defecto (últimos N registros definidos en backend)
    this.fetchLogs();
  }

  private fetchLogs(): void {
    // El backend soporta ventana por defecto cuando no hay filtros
    this.isLoading = true;
    this.auditService
      .getLogs({
        from: this.dateRangeSelected ? this.startDate : undefined,
        to: this.dateRangeSelected ? this.endDate : undefined,
        q: undefined,
        actor_email: this.actorEmail || undefined,
        method: this.methodFilter,
        status: this.showTechDetails ? this.statusFilter : undefined,
        page: this.currentPage,
        per_page: this.pageSize
      })
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe((res: any) => {
        const items = res?.data || [];
        this.totalData = res?.meta?.total || items.length;
        this.totalAll = res?.meta?.total_filtered ?? res?.meta?.total_db ?? this.totalData;
        // Resumen de códigos de estado (si el backend lo envía)
        const sc = res?.meta?.status_counts;
        if (sc) {
          this.success2xx = sc['2xx'] ?? 0;
          this.errors4xx = sc['4xx'] ?? 0;
          this.errors5xx = sc['5xx'] ?? 0;
        } else {
          // Fallback: derivar de la página actual (poco exacto, pero no 0)
          const pageStatuses = (items as any[]).map((x) => Number(x?.status_code || 0)).filter((n) => !isNaN(n));
          this.success2xx = pageStatuses.filter((s) => s >= 200 && s <= 299).length;
          this.errors4xx = pageStatuses.filter((s) => s >= 400 && s <= 499).length;
          this.errors5xx = pageStatuses.filter((s) => s >= 500 && s <= 599).length;
        }
        this.windowed = !!res?.meta?.windowed;
        // Mapear al formato usado por la tabla actual
        this.auditLogs = items.map((it: any) => ({
          id: it?.id,
          user: it?.actor?.name || '-',
          action: (it?.event || it?.method || '-') as string,
          method: it?.method || '-',
          status: it?.status_code ?? '-',
          date: it?.created_at || it?.occurred_at || it?.updated_at,
          detail: it?.message || it?.route || it?.path || '',
          // Campos técnicos
          ip: it?.ip || '-',
          user_agent: it?.user_agent || '-',
          route: it?.route || '-',
          path: it?.path || '-',
          request_id: it?.request_id || '-',
          duration_ms: it?.duration_ms ?? '-'
        }));
        // Actualizar ancla de más antiguos (para navegación incremental)
        const ids = this.auditLogs.map((x) => x.id).filter((x) => typeof x === 'number');
        if (ids.length) {
          const min = Math.min(...ids);
          this.oldestIdSeen = this.oldestIdSeen == null ? min : Math.min(this.oldestIdSeen, min);
        }
        this.updatePageNumbers();
        this.skip = (this.currentPage - 1) * this.pageSize;
      });
  }

  refresh(): void {
    this.currentPage = 1;
    this.fetchLogs();
  }

  exportCsv(): void {
    // Exportación directa desde backend para no recalcular en cliente
    this.auditService.export('csv', {
      from: this.startDate,
      to: this.endDate,
      q: undefined,
      actor_email: this.actorEmail || undefined,
      method: this.methodFilter,
      status: this.showTechDetails ? this.statusFilter : undefined,
    }).subscribe((blob) => {
      this.downloadBlob(blob, `audit_logs_${new Date().toISOString().slice(0,19)}.csv`);
    });
  }

  exportXls(): void {
    // Excel-compatible (texto tabulado); útil para abrir sin advertencias
    this.auditService.export('xls', {
      from: this.startDate,
      to: this.endDate,
      q: undefined,
      actor_email: this.actorEmail || undefined,
      method: this.methodFilter,
      status: this.showTechDetails ? this.statusFilter : undefined,
    }).subscribe((blob) => {
      this.downloadBlob(blob, `audit_logs_${new Date().toISOString().slice(0,19)}.xls`);
    });
  }

  private downloadBlob(blob: Blob, filename: string) {
    // Pequeño helper para descargar el blob que devuelve el backend
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  applyFilters(): void {
    // Reinicia a la primera página y vuelve a consultar al backend
    this.currentPage = 1;
    this.fetchLogs();
  }

  // La paginación ahora es server-side; solo calculamos el offset mostrado
  updatePageData(): void {
    this.skip = (this.currentPage - 1) * this.pageSize;
  }

  updatePageNumbers(): void {
    const pages = Math.ceil(this.totalData / this.pageSize) || 1;
    this.pageNumberArray = Array.from({ length: pages }, (_, i) => i + 1);
    this.visiblePages = this.compactPages(this.currentPage, pages);
  }

  private compactPages(current: number, total: number): (number | string)[] {
    const res: (number | string)[] = [];
    if (total <= 7) {
      for (let i = 1; i <= total; i++) res.push(i);
      return res;
    }
    const add = (v: number | string) => res.push(v);
    add(1);
    const left = Math.max(2, current - 1);
    const right = Math.min(total - 1, current + 1);
    if (left > 2) add('…');
    for (let i = left; i <= right; i++) add(i);
    if (right < total - 1) add('…');
    add(total);
    return res;
  }

  onClickPage(p: number | string): void {
    if (p === '…') return;
    const n = typeof p === 'number' ? p : parseInt(String(p), 10);
    if (!isNaN(n)) this.moveToPage(n);
  }


  PageSize(): void {
    this.pageSize = 10;
    this.currentPage = 1;
    this.fetchLogs();
  }

  moveToPage(page: number): void {
    this.currentPage = page;
    this.fetchLogs();
  }

  getMoreData(direction: 'next' | 'previous'): void {
    if (direction === 'next') {
      if (this.currentPage < this.pageNumberArray.length) {
        this.currentPage++;
      } else if (this.windowed && this.oldestIdSeen) {
        // Auto-cargar una ventana más antigua de forma transparente
        this.loadOlder();
        return;
      }
    } else if (direction === 'previous' && this.currentPage > 1) {
      this.currentPage--;
    }
    this.fetchLogs();
  }

  filterByDate(): void {
    // Aplicar automáticamente al cambiar el rango (si es válido)
    this.currentPage = 1;
    this.fetchLogs();
  }

  // Cargar más antiguos (cuando se está en ventana por defecto)
  loadOlder(): void {
    if (!this.windowed || !this.oldestIdSeen) return;
    this.beforeId = this.oldestIdSeen;
    this.currentPage = 1;
    this.isLoading = true;
    this.auditService
      .getLogs({
        before_id: this.beforeId,
        page: this.currentPage,
        per_page: this.pageSize,
      })
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe((res: any) => {
        const items = res?.data || [];
        this.totalData = res?.meta?.total || items.length;
        this.totalAll = res?.meta?.total_filtered ?? this.totalAll;
        const sc = res?.meta?.status_counts;
        if (sc) {
          this.success2xx = sc['2xx'] ?? this.success2xx;
          this.errors4xx = sc['4xx'] ?? this.errors4xx;
          this.errors5xx = sc['5xx'] ?? this.errors5xx;
        }
        // Reemplazamos dataset a la nueva ventana
        this.auditLogs = items.map((it: any) => ({
          id: it?.id,
          user: it?.actor?.name || '-',
          action: (it?.event || it?.method || '-') as string,
          method: it?.method || '-',
          status: it?.status_code ?? '-',
          date: it?.created_at || it?.occurred_at || it?.updated_at,
          detail: it?.message || it?.route || it?.path || '',
          ip: it?.ip || '-',
          user_agent: it?.user_agent || '-',
          route: it?.route || '-',
          path: it?.path || '-',
          request_id: it?.request_id || '-',
          duration_ms: it?.duration_ms ?? '-'
        }));
        const ids = this.auditLogs.map((x) => x.id).filter((x) => typeof x === 'number');
        if (ids.length) {
          this.oldestIdSeen = Math.min(...ids);
        }
        this.updatePageNumbers();
        this.skip = 0;
      });
  }
}
