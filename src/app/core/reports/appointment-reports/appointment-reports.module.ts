import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from 'src/app/shared/shared.module';
import { AppointmentReportsRoutingModule } from './appointment-reports.routing';
import { AppointmentReportsComponent } from './appointment-reports.component';

@NgModule({
  declarations: [AppointmentReportsComponent],
  imports: [CommonModule, SharedModule, AppointmentReportsRoutingModule],
})
export class AppointmentReportsModule {}

