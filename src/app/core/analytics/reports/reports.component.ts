import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UsuariosRegistradosComponent } from './usuariosRegistrados/usuarios-regis.component';
import { CitasConvscanComponent } from './citasConfCanc/citas-convscan.component';
import { CitasPsicoComponent } from './citasPsico/citas-psico.component';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [
    CommonModule,
    UsuariosRegistradosComponent,
    CitasConvscanComponent,
    CitasPsicoComponent
  ],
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
      key: 'usuarios',
      name: 'Reportes de Usuarios',
      reports: [{ key: 'usuarios-registrados', name: 'Usuarios Registrados' }]
    },
    {
      key: 'citas-pacientes',
      name: 'Reportes de Citas y Pacientes',
      reports: [{ key: 'citas-confirmadas-canceladas', name: 'Citas Confirmadas vs Canceladas' }]
    },
    {
      key: 'productividad',
      name: 'Reportes de Productividad',
      reports: [{ key: 'citas-atendidas-psicologo', name: 'Citas Atendidas por Psicólogo' }]
    }
  ];

  // Abrimos el dropdown correspondiente a la categoría por defecto
  dropdownStates: boolean[] = [false, false, true]; // El tercer dropdown (índice 2) abierto

  constructor() {
    // Al construir el componente, establecemos el título y descripción inicial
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
      case 'usuarios-registrados':
        this.reportTitle = 'Usuarios Registrados';
        this.reportDescription = 'Reporte con la cantidad de usuarios registrados.';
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
      default:
        this.reportTitle = '';
        this.reportDescription = '';
    }
  }
}
