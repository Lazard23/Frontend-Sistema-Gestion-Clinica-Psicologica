import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AppointmentReportsComponent } from './appointment-reports.component';

const routes: Routes = [{ path: '', component: AppointmentReportsComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AppointmentReportsRoutingModule {}

