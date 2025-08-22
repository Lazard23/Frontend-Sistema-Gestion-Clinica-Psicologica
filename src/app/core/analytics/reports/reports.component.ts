import { Component } from '@angular/core';

@Component({
  selector: 'app-reportes',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss']
})
export class ReportsComponent {
  // Inicializamos selectedCategory y selectedReport con valores por defecto
  selectedCategory: string | null = 'productividad';
  selectedReport: string | null = 'citas-atendidas-psicologo';

  reportTitle: string = '';
  reportDescription: string = '';

  categories = [
    {
      key: 'productividad',
      name: 'Reportes de Productividad',
      reports: [
        { key: 'citas-atendidas-psicologo', name: 'Citas Atendidas por Psicólogo' },
        { key: 'citas-por-especialidad', name: 'Citas por Especialidad' }
      ]
    },
    {
      key: 'citas-pacientes',
      name: 'Reportes de Citas y Pacientes',
      reports: [
        { key: 'citas-confirmadas-canceladas', name: 'Citas Confirmadas vs Canceladas' },
        { key: 'citas-por-modalidad', name: 'Citas por Modalidad' },
        { key: 'citas-por-franja-horaria', name: 'Citas por Franja Horaria' }
      ]
    },
    {
      key: 'usuarios',
      name: 'Reportes de Usuarios',
      reports: [{ key: 'usuarios-registrados', name: 'Usuarios Registrados' }]
    }
  ];

  // Estados de los dropdowns por categoría (todos cerrados por defecto)
  dropdownStates: boolean[] = [];

  constructor() {
    // Inicializar estados de dropdowns según cantidad de categorías
    this.dropdownStates = this.categories.map(() => false);
    // Establecer título y descripción inicial del reporte seleccionado
    this.setReportInfo(this.selectedReport);
  }

  openDropdown(index: number): void {
    this.dropdownStates[index] = true;
  }

  closeDropdown(index: number): void {
    this.dropdownStates[index] = false;
  }

  toggleDropdown(index: number, event: Event): void {
    event.preventDefault();
    this.dropdownStates = this.dropdownStates.map((_, i) => i === index);
  }

  selectSubcategory(categoryKey: string, reportKey: string): void {
    this.selectedCategory = categoryKey;
    this.selectedReport = reportKey;
    this.setReportInfo(reportKey);
  }

  private setReportInfo(reportKey: string | null): void {
    switch (reportKey) {
      /*case 'usuarios-registrados':
        this.reportTitle = 'Usuarios Registrados';
        this.reportDescription = 'Reporte con la cantidad de usuarios registrados.';
        break;*/
      case 'usuarios-registrados':
        this.reportTitle = 'Usuarios Registrados';
        this.reportDescription = 'Listado y exportación de usuarios con estado y roles.';
        break;
      case 'citas-confirmadas-canceladas':
        this.reportTitle = 'Citas Confirmadas vs Canceladas';
        this.reportDescription =
          'Comparación entre citas confirmadas y canceladas en un periodo determinado.';
        break;
      case 'citas-atendidas-psicologo':
        this.reportTitle = 'Citas Atendidas por Psicólogo';
        this.reportDescription =
          'Reporte de productividad basado en citas atendidas por psicólogo.';
        break;
      case 'citas-por-especialidad':
        this.reportTitle = 'Citas por Especialidad';
        this.reportDescription = 'Evolución diaria y distribución por especialidad.';
        break;
      case 'citas-por-modalidad':
        this.reportTitle = 'Citas por Modalidad';
        this.reportDescription = 'Distribución de citas por modalidad (presencial, virtual, etc.).';
        break;
      case 'pacientes-nuevos-recurrentes':
        this.reportTitle = '';
        this.reportDescription = '';
        break; // deshabilitado
      case 'citas-por-franja-horaria':
        this.reportTitle = 'Citas por Franja Horaria';
        this.reportDescription = 'Distribución de citas por hora del día para identificar picos.';
        break;
      case 'lead-time':
        this.reportTitle = '';
        this.reportDescription = '';
        break; // deshabilitado
      default:
        this.reportTitle = '';
        this.reportDescription = '';
    }
  }
}
