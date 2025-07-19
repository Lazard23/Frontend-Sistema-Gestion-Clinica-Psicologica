import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { RoomsService } from '../service/rooms.service';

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
  valid_form_success: boolean = false;
  text_validation: any = null;

  psychologistsList: any[] = [];

  constructor(public activedRoute: ActivatedRoute, public roomsService: RoomsService) {}

  ngOnInit(): void {
    this.activedRoute.params.subscribe((resp: any) => {
      this.roomId = resp.id;
    });

    this.roomsService.listDoctors().subscribe((resp: any) => {
      this.psychologistsList = resp.users.data; // ajusta según la estructura real

      if (this.psychologistsList.length > 0) {
        this.userId = this.psychologistsList[0].id;
      }
    });

    this.roomsService.showRoom(this.roomId).subscribe((desp: any) => {
      this.name = desp.room.name;
      this.link = desp.room.link;
      this.userId = desp.room.user.id;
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
    this.valid_form_success = false;
    this.text_validation = null;

    console.log('id de la room es: ', this.roomId);
    console.log('La room a actualizar es: ', data);

    this.roomsService.editRoom(data, this.roomId).subscribe((resp: any) => {
      console.log(resp);
      if (resp.message == 403) {
        this.text_validation = resp.message_text;
      } else {
        this.name = '';
        this.link = '';
        this.valid_form_success = true;
      }
    });
  }
}
