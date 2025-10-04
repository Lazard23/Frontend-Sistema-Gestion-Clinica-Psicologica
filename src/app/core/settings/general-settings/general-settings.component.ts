// general-settings.component.ts
import { Component, OnInit } from '@angular/core';
import { routes } from 'src/app/shared/routes/routes';
import { GeneralSettintsService } from '../service/general-settings.service';

@Component({
  selector: 'app-general-settings',
  templateUrl: './general-settings.component.html',
  styleUrls: ['./general-settings.component.scss']
})
export class GeneralSettingsComponent implements OnInit {
  public routes = routes;
  public cycleType: string = '';
  public startDate: string = '';
  public endDate: string = '';
  public isLoading: boolean = false;
  public activeCycle: any = null;
  public cyclesHistory: any[] = [];

  constructor(private academicCycleService: GeneralSettintsService) {}

  ngOnInit(): void {
    this.loadActiveCycle();
    this.loadCyclesHistory();
  }

  loadActiveCycle(): void {
    this.isLoading = true;
    this.academicCycleService.getActiveCycle().subscribe({
      next: (res: any) => {
        if (res.data) {
          this.activeCycle = res.data;
          this.cycleType = this.activeCycle.cycle_type;
          this.startDate = this.formatDateForInput(this.activeCycle.start_date);
          this.endDate = this.formatDateForInput(this.activeCycle.end_date);
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading active cycle:', err);
        this.isLoading = false;
      }
    });
  }

  loadCyclesHistory(): void {
    this.academicCycleService.getAllCycles().subscribe({
      next: (res: any) => {
        this.cyclesHistory = res.data || [];
      },
      error: (err) => {
        console.error('Error loading cycles history:', err);
      }
    });
  }

  updateCycleSettings(): void {
    if (!this.cycleType || !this.startDate || !this.endDate) {
      alert('Por favor complete todos los campos');
      return;
    }

    if (new Date(this.endDate) <= new Date(this.startDate)) {
      alert('La fecha de fin debe ser posterior a la fecha de inicio');
      return;
    }

    this.isLoading = true;

    const cycleData = {
      cycle_type: this.cycleType,
      start_date: this.startDate,
      end_date: this.endDate
    };

    this.academicCycleService.createCycle(cycleData).subscribe({
      next: (res: any) => {
        alert('Ciclo académico configurado exitosamente');
        this.loadActiveCycle();
        this.loadCyclesHistory();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error updating cycle:', err);
        alert('Error al configurar el ciclo académico');
        this.isLoading = false;
      }
    });
  }

  private formatDateForInput(dateString: string): string {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  }

  getCycleTypeName(type: string): string {
    return type === 'EVEN' ? 'Par (Ciclo I)' : 'Impar (Ciclo II)';
  }

  isCycleActive(cycle: any): boolean {
    const today = new Date();
    const endDate = new Date(cycle.end_date);
    return today <= endDate && cycle.is_active;
  }
}
