import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RoomsRoutingModule } from './rooms-routing.module';
import { RoomsComponent } from './rooms.component';
import { ListRoomsComponent } from './list-rooms/list-rooms.component';


@NgModule({
  declarations: [
    RoomsComponent,
    ListRoomsComponent
  ],
  imports: [
    CommonModule,
    RoomsRoutingModule
  ]
})
export class RoomsModule { }
