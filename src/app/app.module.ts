import { NgModule, LOCALE_ID } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { SharedModule } from './shared/shared.module';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { PermisionInterceptorInterceptor } from './permision-interceptor.interceptor';
import { NgApexchartsModule } from 'ng-apexcharts';
import { ToastService, AngularToastifyModule } from 'angular-toastify';
import { MatDialogModule } from '@angular/material/dialog';
import { ConfirmDialogComponent } from './components/confirm-dialog/confirm-dialog.component';

// import { HeaderComponent } from './common-component/header/header.component';
// import { SidebarComponent } from './common-component/sidebar/sidebar.component';

import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
registerLocaleData(localeEs, 'es');

@NgModule({
  declarations: [
    AppComponent,
    // HeaderComponent,
    // SidebarComponent,
    ConfirmDialogComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    SharedModule,
    NgApexchartsModule,
    AngularToastifyModule,
    MatDialogModule,
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: PermisionInterceptorInterceptor,
      multi: true
    },
    {
      provide: LOCALE_ID,
      useValue: 'es'
    },
    ToastService
  ],
  bootstrap: [AppComponent],
  exports: [
    // HeaderComponent,
    // SidebarComponent,
  ]
})
export class AppModule {}
