import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PagesRoutingModule } from './pages-routing.module';
import { PagesComponent } from './pages.component';
import { WelcomeComponent } from './welcome/welcome.component';
import { NavbarComponent } from './navbar/navbar.component';
import { FooterComponent } from './footer/footer.component';

@NgModule({
  declarations: [PagesComponent, WelcomeComponent, NavbarComponent, FooterComponent],
  imports: [CommonModule, PagesRoutingModule]
})
export class PagesModule {}
