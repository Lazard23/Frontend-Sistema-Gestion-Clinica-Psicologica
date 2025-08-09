import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { RoomsService } from '../service/rooms.service';
import { AuthService } from 'src/app/shared/auth/auth.service';
import { NotificationService } from 'src/app/notification/notification.service';

@Component({
  selector: 'app-edit-room',
  templateUrl: './edit-room.component.html',
  styleUrls: ['./edit-room.component.scss']
})
export class EditRoomComponent {
  roomId: any;

  name: string = '';
  userId: Number = 0;
  link: string = '';

  valid_form: boolean = false;

  psychologistsList: any[] = [];

  constructor(
    public activedRoute: ActivatedRoute,
    public roomsService: RoomsService,
    public auth: AuthService,
    public notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.activedRoute.params.subscribe((params: any) => {
      const routeId = params.id ?? null;

      this.roomsService.listDoctors().subscribe((resp: any) => {
        console.log('todos los usuarios: ', resp.users);
        this.psychologistsList = resp.users.data;

        if (routeId) {
          // Caso: URL trae ID de room
          this.roomId = routeId;
        } else {
          // Caso: buscar room_id del usuario logueado
          this.userId = this.auth.user.id;
          const loggedUser = this.psychologistsList.find((u) => u.id === this.userId);
          this.roomId = loggedUser ? loggedUser.room_id : null;
        }

        // Solo cargar datos si tenemos roomId
        if (this.roomId) {
          this.roomsService.showRoom(this.roomId).subscribe((desp: any) => {
            console.log('El room es: ', desp.room);
            this.name = desp.room.name;
            this.link = desp.room.link;
            this.userId = desp.room.user.id;
          });
        }
      });
    });
  }

  update() {
    this.valid_form = false;
    if (!this.name) {
      this.valid_form = true;
      return;
    }
    if (!this.link) {
      this.valid_form = true;
      return;
    }

    let data = {
      name: this.name,
      user_id: this.userId,
      link: this.link
    };

    console.log('id de la room es: ', this.roomId);
    console.log('La room a actualizar es: ', data);

    this.roomsService.editRoom(data, this.roomId).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.notificationService.showError(resp.message_text);
      } else {
        this.notificationService.showSuccess('La sala se actualizo correctamente.');
      }
    });
  }
}
