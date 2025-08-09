import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RoomsComponent } from './rooms.component';
import { ListRoomsComponent } from './list-rooms/list-rooms.component';
import { AddRoomsComponent } from './add-rooms/add-rooms.component';
import { EditRoomComponent } from './edit-room/edit-room.component';

const routes: Routes = [
  {
    path: '',
    component: RoomsComponent,
    children: [
      {
        path: 'list', //Url de acceso (localhost/rooms/list)
        component: ListRoomsComponent
      },
      {
        path: 'add',
        component: AddRoomsComponent
      },
      {
        path: 'edit',
        component: EditRoomComponent
      },
      {
        path: 'edit/:id',
        component: EditRoomComponent
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RoomsRoutingModule {}
