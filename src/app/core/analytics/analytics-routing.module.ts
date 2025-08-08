import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReportsComponent } from './reports/reports.component';
import { AuditComponent } from './audit/audit.component';

const routes: Routes = [
  { path: 'reports', component: ReportsComponent },
  { path: 'audit', component: AuditComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AnalyticsRoutingModule {}
