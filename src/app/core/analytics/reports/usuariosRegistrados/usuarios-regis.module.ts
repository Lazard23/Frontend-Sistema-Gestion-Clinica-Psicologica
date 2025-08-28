import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UsuariosRegisRoutingModule } from './usuarios-regis-routing.module';
import { UsuariosRegisComponent } from './usuarios-regis.component';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [UsuariosRegisComponent],
  imports: [CommonModule, UsuariosRegisRoutingModule, SharedModule],
  exports: [UsuariosRegisComponent]
})
export class UsuariosRegisModule {}
