import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { EmotionalCheckinService } from '../../services/emotional-checkin.service';
import { EmotionalCheckin, EmotionalCheckinFilters, DashboardStats } from 'src/app/shared/models/emotional-checkin.model';
import { routes } from 'src/app/shared/routes/routes';

@Component({
  selector: 'app-checkin-list',
  templateUrl: './checkin-list.component.html',
  styleUrls: ['./checkin-list.component.scss']
})
export class CheckinListComponent implements OnInit {
  public routes = routes;
  public checkins: EmotionalCheckin[] = [];
  public isLoading = false;
  public showFilters = false;

  // Pagination
  public currentPage = 1;
  public pageSize = 20;
  public totalItems = 0;
  public totalPages = 0;

  // Filters
  public filters: EmotionalCheckinFilters = {
    page: 1,
    per_page: 20
  };

  public riskLevels = [
    { value: '', label: 'Todos' },
    { value: 'low', label: 'Bajo' },
    { value: 'medium', label: 'Medio' },
    { value: 'high', label: 'Alto' }
  ];

  public statusOptions = [
    { value: '', label: 'Todos' },
    { value: 'pending', label: 'Pendiente' },
    { value: 'processing', label: 'Procesando' },
    { value: 'completed', label: 'Completado' },
    { value: 'failed', label: 'Fallido' }
  ];

  // Stats
  public stats: DashboardStats | null = null;

  constructor(
    private checkinService: EmotionalCheckinService,
    private router: Router
  ) {}

  ngOnInit(): void {
    console.log('CheckinListComponent initialized!');
    this.loadCheckins();
    console.log('Cargando estadísticas del dashboard...');
    this.loadStats();
  }

  loadCheckins(): void {
    this.isLoading = true;
    this.filters.page = this.currentPage;
    this.filters.per_page = this.pageSize;

    console.log('Loading checkins with filters:', this.filters);

    this.checkinService.getAllCheckins(this.filters).subscribe({
      next: (response) => {
        console.log('API Response:', response);
        console.log('Data received:', response.data);
        console.log('Checkins array:', response.data.data);
        this.checkins = response.data.data;
        this.totalItems = response.data.total;
        this.totalPages = response.data.last_page;
        this.isLoading = false;
        console.log('Checkins assigned:', this.checkins.length, 'items');
      },
      error: (error) => {
        console.error('Error loading checkins:', error);
        console.error('Error status:', error.status);
        console.error('Error message:', error.message);
        console.error('Error details:', error.error);
        this.isLoading = false;
      }
    });
  }

  loadStats(): void {
    this.checkinService.getDashboardStats().subscribe({
      next: (response) => {
        this.stats = response;
      },
      error: (error) => {
        console.error('Error loading stats:', error);
      }
    });
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadCheckins();
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.loadCheckins();
  }

  applyFilters(): void {
    this.currentPage = 1;
    this.loadCheckins();
    this.showFilters = false;
  }

  clearFilters(): void {
    this.filters = {
      page: 1,
      per_page: 20
    };
    this.currentPage = 1;
    this.loadCheckins();
  }

  viewDetail(id: number): void {
    this.router.navigate(['/emotional-checkins', id]);
  }

  getRiskLevelClass(riskLevel: string | null): string {
    switch (riskLevel) {
      case 'high': return 'badge-danger';
      case 'medium': return 'badge-warning';
      case 'low': return 'badge-success';
      default: return 'badge-secondary';
    }
  }

  getRiskLevelLabel(riskLevel: string | null): string {
    switch (riskLevel) {
      case 'high': return 'Alto';
      case 'medium': return 'Medio';
      case 'low': return 'Bajo';
      default: return 'Desconocido';
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'completed': return 'badge-success';
      case 'processing': return 'badge-info';
      case 'pending': return 'badge-warning';
      case 'failed': return 'badge-danger';
      default: return 'badge-secondary';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'completed': return 'Completado';
      case 'processing': return 'Procesando';
      case 'pending': return 'Pendiente';
      case 'failed': return 'Fallido';
      default: return status;
    }
  }

  getEmotionIcon(emotion: string | undefined): string {
    if (!emotion) return 'fa-question';
    
    const emotionLower = emotion.toLowerCase();
    if (emotionLower.includes('ansied') || emotionLower.includes('anxiety')) return 'fa-heart-crack';
    if (emotionLower.includes('triste') || emotionLower.includes('sad')) return 'fa-cloud-rain';
    if (emotionLower.includes('estres') || emotionLower.includes('stress')) return 'fa-bolt';
    if (emotionLower.includes('feliz') || emotionLower.includes('happy') || emotionLower.includes('content')) return 'fa-face-smile';
    if (emotionLower.includes('miedo') || emotionLower.includes('fear')) return 'fa-ghost';
    if (emotionLower.includes('enojo') || emotionLower.includes('angry')) return 'fa-fire';
    
    return 'fa-heart';
  }
}
