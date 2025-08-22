import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';

import { ReportsComponent } from './reports.component';
import { UsuariosRegisModule } from './usuariosRegistrados/usuarios-regis.module';
import { CitasConvscanComponent } from './citasConfCanc/citas-convscan.component';
import { CitasPsicoComponent } from './citasPsico/citas-psico.component';
import { CitasEspecialidadComponent } from './citasEspecialidad/citas-especialidad.component';
import { CitasModalidadComponent } from './citasModalidad/citas-modalidad.component';
import { CitasFranjaComponent } from './citasFranja/citas-franja.component';
// import { CitasConvscanModule } from './citasConfCanc/citas-convscan.module';
// import { CitasPsicoModule } from './citasPsico/citas-psico.module';

@NgModule({
  declarations: [ReportsComponent, CitasConvscanComponent, CitasPsicoComponent, CitasEspecialidadComponent, CitasModalidadComponent, CitasFranjaComponent],
  imports: [CommonModule, SharedModule, UsuariosRegisModule],
  exports: [ReportsComponent]
})
export class ReportsModule {}
