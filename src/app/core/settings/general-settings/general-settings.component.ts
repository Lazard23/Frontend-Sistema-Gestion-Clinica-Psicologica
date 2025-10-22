import { Component, OnInit } from '@angular/core';
import { routes } from 'src/app/shared/routes/routes';
import { GeneralSettintsService } from '../service/general-settings.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-general-settings',
  templateUrl: './general-settings.component.html',
  styleUrls: ['./general-settings.component.scss']
})
export class GeneralSettingsComponent implements OnInit {
  public routes = routes;
  public cycleType = '';
  public startDate = '';
  public endDate = '';
  public isLoading = false;
  public activeCycle: any = null;
  public cyclesHistory: any[] = [];

  public editCycle: any = { id: null, start_date: '', end_date: '' };
  public isModalOpen = false;

  constructor(private academicCycleService: GeneralSettintsService) {}

  ngOnInit(): void {
    this.loadActiveCycle();
    this.loadCyclesHistory();
  }

  loadActiveCycle(): void {
    this.academicCycleService.getActiveCycle().subscribe({
      next: (res: any) => (this.activeCycle = res.data || null),
      error: (err) => console.error('Error loading active cycle:', err)
    });
  }

  loadCyclesHistory(): void {
    this.academicCycleService.getAllCycles().subscribe({
      next: (res: any) => (this.cyclesHistory = res.data || []),
      error: (err) => console.error('Error loading cycles history:', err)
    });
  }

  updateCycleSettings(): void {
    if (!this.cycleType || !this.startDate || !this.endDate) {
      Swal.fire('Campos incompletos', 'Por favor complete todos los campos.', 'warning');
      return;
    }

    if (new Date(this.endDate) <= new Date(this.startDate)) {
      Swal.fire('Error', 'La fecha de fin debe ser posterior a la fecha de inicio.', 'error');
      return;
    }

    this.isLoading = true;
    const data = {
      cycle_type: this.cycleType,
      start_date: this.startDate,
      end_date: this.endDate
    };

    this.academicCycleService.createCycle(data).subscribe({
      next: (res: any) => {
        Swal.fire('Éxito', 'Ciclo académico configurado correctamente.', 'success');
        this.loadActiveCycle();
        this.loadCyclesHistory();
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        let errorMessage = 'No se pudo configurar el ciclo académico.';

        // 1️⃣ Si Laravel devuelve 'message' (casos de validaciones personalizadas)
        if (err.error?.message) {
          errorMessage = err.error.message;
        }

        // 2️⃣ Si Laravel devuelve errores de validación (422 con 'errors')
        else if (err.error?.errors) {
          const allErrors = Object.values(err.error.errors).flat();
          errorMessage = allErrors.join('<br>'); // Muestra cada error en una nueva línea
        }

        Swal.fire({
          title: 'Error',
          html: errorMessage,
          icon: 'error'
        });
      }
    });
  }

  openModalEdit(cycle: any): void {
    this.editCycle = { ...cycle };
    this.isModalOpen = true;
    document.body.style.overflow = 'hidden';
  }

  closeModal(): void {
    this.isModalOpen = false;
    document.body.style.overflow = 'auto';
  }

  confirmUpdateCycle(): void {
    if (!this.editCycle.start_date || !this.editCycle.end_date) {
      Swal.fire('Campos requeridos', 'Debe completar ambas fechas.', 'warning');
      return;
    }

    if (new Date(this.editCycle.end_date) <= new Date(this.editCycle.start_date)) {
      Swal.fire('Error', 'La fecha final debe ser posterior a la de inicio.', 'error');
      return;
    }

    this.academicCycleService.updateCycle(this.editCycle.id, this.editCycle).subscribe({
      next: (res: any) => {
        Swal.fire('Actualizado', res.message, 'success');
        this.loadActiveCycle();
        this.loadCyclesHistory();
        this.closeModal();
      },
      error: (err) => {
        let errorMessage = 'No se pudo actualizar el ciclo.';

        if (err.error?.message) {
          errorMessage = err.error.message;
        } else if (err.error?.errors) {
          const allErrors = Object.values(err.error.errors).flat();
          errorMessage = allErrors.join('<br>');
        }

        Swal.fire({
          title: 'Error',
          html: errorMessage,
          icon: 'error'
        });

        console.error(err);
      }
    });
  }

  confirmDeleteCycle(cycle: any): void {
    Swal.fire({
      title: '¿Eliminar ciclo?',
      text: `Esta acción eliminará el ciclo ${this.getCycleTypeName(cycle.cycle_type)} (${
        cycle.start_date
      } - ${cycle.end_date})`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((res) => {
      if (res.isConfirmed) {
        this.academicCycleService.deleteCycle(cycle.id).subscribe({
          next: (resp: any) => {
            Swal.fire('Eliminado', resp.message, 'success');
            this.loadActiveCycle();
            this.loadCyclesHistory();
          },
          error: (err) => {
            Swal.fire('Error', 'No se pudo eliminar el ciclo.', 'error');
            console.error(err);
          }
        });
      }
    });
  }

  getCycleTypeName(type: string): string {
    return type === 'EVEN' ? 'Par (Ciclo I)' : 'Impar (Ciclo II)';
  }
}
