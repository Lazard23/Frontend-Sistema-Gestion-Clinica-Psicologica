import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RoomsRoutingModule } from './rooms-routing.module';
import { RoomsComponent } from './rooms.component';
import { ListRoomsComponent } from './list-rooms/list-rooms.component';
import { AddRoomsComponent } from './add-rooms/add-rooms.component';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { EditRoomComponent } from './edit-room/edit-room.component';

@NgModule({
  declarations: [RoomsComponent, ListRoomsComponent, AddRoomsComponent, EditRoomComponent],
  imports: [
    CommonModule,
    RoomsRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    RouterModule
  ]
})
export class RoomsModule {}
