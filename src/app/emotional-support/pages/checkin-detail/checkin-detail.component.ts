import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EmotionalCheckinService } from '../../services/emotional-checkin.service';
import { EmotionalCheckin } from 'src/app/shared/models/emotional-checkin.model';
import { routes } from 'src/app/shared/routes/routes';
import { NotificationService } from 'src/app/notification/notification.service';

@Component({
  selector: 'app-checkin-detail',
  templateUrl: './checkin-detail.component.html',
  styleUrls: ['./checkin-detail.component.scss']
})
export class CheckinDetailComponent implements OnInit {
  public routes = routes;
  public checkin: EmotionalCheckin | null = null;
  public isLoading = false;
  public isReanalyzing = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private checkinService: EmotionalCheckinService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadCheckin(parseInt(id, 10));
    }
  }

  loadCheckin(id: number): void {
    this.isLoading = true;
    this.checkinService.getAdminCheckinById(id).subscribe({
      next: (response) => {
        this.checkin = response.data;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading checkin:', error);
        this.isLoading = false;
        this.notificationService.showError('Error al cargar el registro');
      }
    });
  }

  reanalyze(): void {
    if (!this.checkin) return;
    
    this.isReanalyzing = true;
    this.checkinService.reanalyzeCheckin(this.checkin.id).subscribe({
      next: (response) => {
        this.notificationService.showSuccess(response.message);
        this.loadCheckin(this.checkin!.id);
        this.isReanalyzing = false;
      },
      error: (error) => {
        console.error('Error reanalyzing:', error);
        this.notificationService.showError('Error al reprocesar el análisis');
        this.isReanalyzing = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/emotional-checkins']);
  }

  getRiskLevelClass(riskLevel: string | null): string {
    switch (riskLevel) {
      case 'high': return 'alert-danger';
      case 'medium': return 'alert-warning';
      case 'low': return 'alert-success';
      default: return 'alert-secondary';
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

  formatDate(date: string): string {
    return new Date(date).toLocaleString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
