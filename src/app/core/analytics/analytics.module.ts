import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AnalyticsRoutingModule } from './analytics-routing.module';
import { ReportsModule } from './reports/reports.module';

@NgModule({
  declarations: [],
  imports: [CommonModule, AnalyticsRoutingModule, ReportsModule]
})
export class AnalyticsModule {}
