import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UsuariosRegisComponent } from './usuarios-regis.component';

const routes: Routes = [{ path: '', component: UsuariosRegisComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UsuariosRegisRoutingModule {}
